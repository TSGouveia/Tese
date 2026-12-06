using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

/// <summary>Command-line build used by run_dt_test.bat.</summary>
public static class DTBuild
{
    public static void BuildWindows()
    {
        var opts = new BuildPlayerOptions
        {
            scenes = new[] { "Assets/Scenes/SampleScene.unity" },
            locationPathName = "Build/TESE.exe",
            target = BuildTarget.StandaloneWindows64,
            options = BuildOptions.None
        };
        BuildReport r = BuildPipeline.BuildPlayer(opts);
        Debug.Log($"[DTBuild] Result: {r.summary.result}, errors: {r.summary.totalErrors}");
        EditorApplication.Exit(r.summary.result == BuildResult.Succeeded ? 0 : 1);
    }
}
