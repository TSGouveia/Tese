using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Text;
using UnityEngine;
using Debug = UnityEngine.Debug;

/// <summary>
/// Digital Twin evaluation logger (T1-T8 of the DT-mode evaluation).
/// Writes raw CSVs only; all statistics are computed offline.
/// No PLC firmware changes are needed: every timestamp comes from one clock (the PC).
///
/// Output: Metrics_Logs/DT_yyyyMMdd_HHmmss/
///   telemetry.csv     every JSON message from the PLC (receive + dispatch time)
///   commands.csv      every HTTP command sent to the PLC (send + response time)
///   sensor_edges.csv  virtual and physical sensor edges, per pin
///   snaps.csv         every snap (startup / VC / DT sync), with error before correction
///   connection.csv    connect / disconnect / reconnect events
///   consistency.csv   1 Hz sample: virtual vs physical mismatches, fps, memory
///   events.csv        markers (startup phases, keys, mode changes)
///   run_info.txt      configuration of the run
///
/// Command-line flags (build) or Inspector (editor):
///   -nodtmetrics  disable logging
///   -nosnap       disable runtime snapping (startup calibration still happens); error is still logged
///   -runlabel X   free label written to run_info.txt (e.g. "T3_nosnap_run2")
///   -metricsdelay S seconds after startup before data is recorded (default 120, skips calibration lap)
/// Keys: F8 = marker, F9 = toggle snapping, F10 = camera-test overlay.
/// </summary>
public class DTMetrics : MonoBehaviour
{
    // ------------------------------------------------------------------ static API
    public static bool Enabled { get; private set; } = true;
    public static bool SnapDisabled { get; private set; } = false;
    public static string RunLabel { get; private set; } = "";

    private static readonly Stopwatch _clock = Stopwatch.StartNew();
    /// <summary>Monotonic milliseconds since app start. Thread-safe.</summary>
    public static double NowMs => _clock.Elapsed.TotalMilliseconds;

    private static volatile int _frame;          // main-thread frame number, readable from any thread
    private static DTMetrics _instance;
    private static string _dir;
    private static readonly Dictionary<string, ConcurrentQueue<string>> _queues = new();
    private static readonly Dictionary<string, string> _headers = new()
    {
        { "telemetry",    "t_recv_ms,t_dispatch_ms,frame_recv,frame_dispatch,endpoint,port,value,raw_value_repeat,is_relay,is_skill_echo" },
        { "commands",     "cmd_id,t_send_ms,t_response_ms,frame_send,kind,sequence,url,attempt,success,http_code,response" },
        { "sensor_edges", "t_ms,frame,kit,pin,real_port,source,active,raw" },
        { "snaps",        "t_ms,frame,source,trigger,kit,pin,product,err_pos_m,err_ang_deg,err_dx_m,err_dz_m,applied,snap_disabled" },
        { "connection",   "t_ms,endpoint,event,detail" },
        { "consistency",  "t_ms,frame,mode,n_bindings,n_known,n_mismatch,mismatch_pins,fps,frame_ms,mem_mb,active_sequences,snap_disabled" },
        { "events",       "t_ms,frame,event,detail" },
    };
    private static readonly object _initLock = new object();
    private static int _cmdCounter;
    private static readonly Dictionary<string, bool> _lastTelemetryValue = new();

    // ------------------------------------------------------------------ inspector
    [Tooltip("Ignored in builds if -nodtmetrics is passed.")]
    public bool enableLogging = true;
    [Tooltip("Disable runtime snapping for the T3 no-snap run (still logs the error).")]
    public bool disableSnapping = false;
    public string runLabel = "long_run";
    [Tooltip("Seconds between consistency samples.")]
    public float consistencyInterval = 1.0f;
    [Tooltip("Ignore mismatches shorter than this (ms) when the analysis computes divergence; only stored here.")]
    public float mismatchGraceMs = 500f;
    [Tooltip("Seconds after app start before any data is recorded (skips the calibration lap).")]
    public float startDelaySeconds = 120f;

    /// <summary>True once the start delay has elapsed and lines are being recorded.</summary>
    public static bool Armed { get; private set; } = false;
    private static double _armAtMs;

    private bool _overlay;
    private double _lastTelemetryMs = -1;
    private int _overlayToggle;
    private float _nextConsistency;
    private float _fpsAccum; private int _fpsFrames;

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    private static void Bootstrap()
    {
        if (FindFirstObjectByType<DTMetrics>() != null) return;
        var go = new GameObject("DTMetrics");
        go.AddComponent<DTMetrics>();
    }

    void Awake()
    {
        if (_instance != null && _instance != this) { Destroy(gameObject); return; }
        _instance = this;
        DontDestroyOnLoad(gameObject);
        CultureInfo.DefaultThreadCurrentCulture = CultureInfo.InvariantCulture;

        string[] args = Environment.GetCommandLineArgs();
        bool argNoMetrics = Array.IndexOf(args, "-nodtmetrics") >= 0;
        bool argNoSnap = Array.IndexOf(args, "-nosnap") >= 0;
        int li = Array.IndexOf(args, "-runlabel");
        if (li >= 0 && li + 1 < args.Length) runLabel = args[li + 1];
        int di = Array.IndexOf(args, "-metricsdelay");
        if (di >= 0 && di + 1 < args.Length && float.TryParse(args[di + 1], NumberStyles.Float, CultureInfo.InvariantCulture, out float d)) startDelaySeconds = d;
        _armAtMs = startDelaySeconds * 1000.0;
        Armed = startDelaySeconds <= 0f;

        Enabled = enableLogging && !argNoMetrics;
        SnapDisabled = disableSnapping || argNoSnap;
        RunLabel = runLabel;
        if (!Enabled) return;

        string baseDir = Application.isEditor ? Directory.GetParent(Application.dataPath).FullName : Directory.GetCurrentDirectory();
        _dir = Path.Combine(baseDir, "Metrics_Logs", "DT_" + DateTime.Now.ToString("yyyyMMdd_HHmmss"));
        Directory.CreateDirectory(_dir);
        lock (_initLock)
        {
            foreach (var kv in _headers)
            {
                _queues[kv.Key] = new ConcurrentQueue<string>();
                File.WriteAllText(Path.Combine(_dir, kv.Key + ".csv"), kv.Value + "\n");
            }
        }

        File.WriteAllText(Path.Combine(_dir, "run_info.txt"),
            $"start_local={DateTime.Now:O}\nrun_label={RunLabel}\nsnap_disabled={SnapDisabled}\n" +
            $"unity={Application.unityVersion}\nplatform={Application.platform}\n" +
            $"fixed_dt={Time.fixedDeltaTime}\nmismatch_grace_ms={mismatchGraceMs}\nstart_delay_s={startDelaySeconds}\nargs={string.Join(" ", args)}\n");

        OperationModeManager.OnModeChanged += m => Event("mode_changed", m.ToString());
        Debug.Log($"[DTMetrics] Logging to {_dir} (snapDisabled={SnapDisabled}, recording starts after {startDelaySeconds:F0}s)");
    }

    void Update()
    {
        _frame = Time.frameCount;
        if (!Enabled) return;

        if (!Armed && NowMs >= _armAtMs)
        {
            Armed = true;
            ResetTelemetryHistory();
            _fpsAccum = 0; _fpsFrames = 0;
            Event("recording_started", $"delay_s={startDelaySeconds:F0}");
            Debug.Log("[DTMetrics] Start delay over: recording data now.");
        }
        if (!Armed) return;

        _fpsAccum += Time.unscaledDeltaTime; _fpsFrames++;

        var kb = UnityEngine.InputSystem.Keyboard.current;
        if (kb != null && kb.f8Key.wasPressedThisFrame) Event("marker", "F8");
        if (kb != null && kb.f9Key.wasPressedThisFrame)
        {
            SnapDisabled = !SnapDisabled;
            Event("snap_toggled", SnapDisabled ? "disabled" : "enabled");
        }
        if (kb != null && kb.f10Key.wasPressedThisFrame) _overlay = !_overlay;

        if (Time.unscaledTime >= _nextConsistency)
        {
            _nextConsistency = Time.unscaledTime + consistencyInterval;
            SampleConsistency();
            Flush();
        }
    }

    void OnApplicationQuit() { Flush(); }
    void OnDestroy() { if (_instance == this) Flush(); }

    // ------------------------------------------------------------------ logging calls
    /// <summary>Called on the main thread when the message is dispatched to subscribers.</summary>
    public static void TelemetryDispatched(string endpoint, string port, bool value, double tRecv, int frameRecv)
    {
        if (!Enabled) return;
        bool repeat;
        lock (_lastTelemetryValue)
        {
            // The PLC only sends changes: two equal values in a row on the same port mean a lost transition
            // (except right after (re)connection, when the PLC resends everything).
            repeat = _lastTelemetryValue.TryGetValue(port, out bool prev) && prev == value;
            _lastTelemetryValue[port] = value;
        }
        bool isRelay = port.StartsWith("R");
        bool isInput = port.StartsWith("I");
        bool isSkill = !isRelay && !isInput;
        if (_instance != null) { _instance._lastTelemetryMs = NowMs; if (isInput) _instance._overlayToggle++; }
        Write("telemetry", $"{tRecv:F3},{NowMs:F3},{frameRecv},{_frame},{Csv(endpoint)},{Csv(port)},{(value ? 1 : 0)},{(repeat ? 1 : 0)},{(isRelay ? 1 : 0)},{(isSkill ? 1 : 0)}");
    }

    public static void ResetTelemetryHistory()
    {
        lock (_lastTelemetryValue) _lastTelemetryValue.Clear();
    }

    /// <summary>Returns a command id; pass it to CommandResponse.</summary>
    public static int NextCommandId()
    {
        return System.Threading.Interlocked.Increment(ref _cmdCounter);
    }

    public static void CommandResponse(int id, double tSend, string kind, string sequence, string url, int attempt, bool success, long code, string response)
    {
        if (!Enabled) return;
        Write("commands", $"{id},{tSend:F3},{NowMs:F3},{_frame},{kind},{Csv(sequence)},{Csv(url)},{attempt},{(success ? 1 : 0)},{code},{Csv(Truncate(response, 60))}");
    }

    /// <summary>source = "virtual" (Unity trigger volume) or "physical" (PLC input).</summary>
    public static void SensorEdge(string kit, string pin, string realPort, string source, bool active, bool raw)
    {
        if (!Enabled) return;
        Write("sensor_edges", $"{NowMs:F3},{_frame},{Csv(kit)},{Csv(pin)},{Csv(realPort)},{source},{(active ? 1 : 0)},{(raw ? 1 : 0)}");
    }

    /// <summary>
    /// source: "startup" | "vc_virtual" | "dt_sync". trigger: "real" | "sim" | "both" | "-".
    /// Error = product pose BEFORE correction minus target pose.
    /// </summary>
    public static void Snap(string source, string trigger, string kit, string pin, string product,
                            Vector3 current, Vector3 target, float angleDeg, bool applied)
    {
        if (!Enabled) return;
        float dx = current.x - target.x, dz = current.z - target.z;
        float pos = Mathf.Sqrt(dx * dx + dz * dz); // horizontal error (belt plane); Y is held by the belt
        Write("snaps", $"{NowMs:F3},{_frame},{source},{trigger},{Csv(kit)},{Csv(pin)},{Csv(product)},{pos:F5},{angleDeg:F3},{dx:F5},{dz:F5},{(applied ? 1 : 0)},{(SnapDisabled ? 1 : 0)}");
    }

    public static void Connection(string endpoint, string evt, string detail = "")
    {
        if (!Enabled) return;
        if (evt == "connected") ResetTelemetryHistory();
        Write("connection", $"{NowMs:F3},{Csv(endpoint)},{evt},{Csv(detail)}");
    }

    public static void Event(string evt, string detail = "")
    {
        if (!Enabled) return;
        Write("events", $"{NowMs:F3},{_frame},{evt},{Csv(detail)}");
    }

    // ------------------------------------------------------------------ consistency (T7/T8)
    private void SampleConsistency()
    {
        int nBind = 0, nKnown = 0, nMis = 0;
        var mis = new StringBuilder();
        foreach (var sc in FindObjectsByType<AASSensorController>(FindObjectsSortMode.None))
        {
            foreach (var (b, known) in sc.GetDTBindings())
            {
                nBind++;
                if (!known) continue;
                nKnown++;
                bool physActive = b.activeLow ? !b.realState : b.realState;
                if (physActive != b.lastState)
                {
                    nMis++;
                    if (mis.Length > 0) mis.Append('|');
                    mis.Append(sc.gameObject.name).Append('.').Append(b.pinId);
                }
            }
        }
        int active = 0;
        foreach (var re in FindObjectsByType<AASRuleEngine>(FindObjectsSortMode.None)) active += re.activeSequences.Count;

        float fps = _fpsFrames > 0 ? _fpsFrames / Mathf.Max(_fpsAccum, 1e-6f) : 0f;
        float fms = _fpsFrames > 0 ? 1000f * _fpsAccum / _fpsFrames : 0f;
        _fpsAccum = 0; _fpsFrames = 0;
        float mem = UnityEngine.Profiling.Profiler.GetTotalAllocatedMemoryLong() / (1024f * 1024f);

        Write("consistency", $"{NowMs:F3},{_frame},{OperationModeManager.Current},{nBind},{nKnown},{nMis},{Csv(mis.ToString())},{fps:F2},{fms:F3},{mem:F1},{active},{(SnapDisabled ? 1 : 0)}");
    }

    // ------------------------------------------------------------------ camera overlay (T1-B)
    void OnGUI()
    {
        if (!_overlay) return;
        // Big square that flips colour on every PLC input event + ms clock, for the 240 fps camera test.
        var col = (_overlayToggle % 2 == 0) ? Color.black : Color.white;
        var tex = Texture2D.whiteTexture;
        var prev = GUI.color;
        GUI.color = col;
        GUI.DrawTexture(new Rect(10, 10, 220, 220), tex);
        GUI.color = Color.yellow;
        var style = new GUIStyle(GUI.skin.label) { fontSize = 28 };
        GUI.Label(new Rect(10, 235, 600, 40), $"t={NowMs:F0} ms  ev#{_overlayToggle}", style);
        GUI.color = prev;
    }

    // ------------------------------------------------------------------ io
    private static void Write(string file, string line)
    {
        if (!Enabled || _dir == null) return;
        // Before the start delay only low-volume markers are kept (startup / connection), not measurements.
        if (!Armed && file != "events" && file != "connection") return;
        if (_queues.TryGetValue(file, out var q)) q.Enqueue(line);
    }

    private static void Flush()
    {
        if (_dir == null) return;
        foreach (var kv in _queues)
        {
            if (kv.Value.IsEmpty) continue;
            var sb = new StringBuilder();
            while (kv.Value.TryDequeue(out var l)) sb.Append(l).Append('\n');
            try { File.AppendAllText(Path.Combine(_dir, kv.Key + ".csv"), sb.ToString()); }
            catch (Exception e) { Debug.LogWarning($"[DTMetrics] write failed: {e.Message}"); }
        }
    }

    private static string Csv(string s)
    {
        if (string.IsNullOrEmpty(s)) return "";
        s = s.Replace("\r", " ").Replace("\n", " ");
        return (s.IndexOf(',') >= 0 || s.IndexOf('"') >= 0) ? "\"" + s.Replace("\"", "\"\"") + "\"" : s;
    }

    private static string Truncate(string s, int n) => string.IsNullOrEmpty(s) ? "" : (s.Length <= n ? s : s.Substring(0, n));
}
