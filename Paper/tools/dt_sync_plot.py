"""Virtual-vs-physical sensor offset per pin, from a DT-mode metrics run.

Usage: python dt_sync_plot.py <run_folder> <out_basename>
Reads sensor_edges.csv, normalizes the polarity of the limit-switch pins whose
virtual state is logged inverted, pairs every physical edge with the nearest
virtual edge of the same state (within +/-5 s) and draws one box per pin.
"""
import sys
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Patch

plt.rcParams.update({
    'font.family': 'sans-serif', 'font.sans-serif': ['Arial', 'Helvetica', 'DejaVu Sans'],
    'font.size': 8, 'axes.labelsize': 8, 'xtick.labelsize': 7, 'ytick.labelsize': 7,
    'legend.fontsize': 7, 'legend.frameon': False, 'axes.linewidth': 0.6,
    'axes.grid': True, 'grid.color': '#dddddd', 'grid.linewidth': 0.5,
    'savefig.bbox': 'tight', 'savefig.pad_inches': 0.02, 'pdf.fonttype': 42,
})
BLUE, ORANGE, GREY = '#2b5c8f', '#d35400', '#666666'

INVERTED = {('Conveyor_C', 'Conveyor_C_Rotate0'), ('Conveyor_C', 'Conveyor_C_Rotate90'),
            ('Conveyor_E', 'Conveyor_E_Rotate0'), ('Conveyor_E', 'Conveyor_E_Rotate90'),
            ('Punch_FMS', 'Sensor_Down'), ('Punch_FMS', 'Sensor_Up'),
            ('Conveyor_A', 'Sensor_Left'), ('Conveyor_A', 'Sensor_Right')}
EXCLUDED = set()

# (kit, pin, label, group)  group: 'limit' or 'work'
PINS = [
    ('Conveyor_A', 'Sensor_Left', 'A left end', 'limit'),
    ('Conveyor_A', 'Sensor_Right', 'A right end', 'limit'),
    ('Conveyor_C', 'Conveyor_C_Rotate0', 'C at 0°', 'limit'),
    ('Conveyor_C', 'Conveyor_C_Rotate90', 'C at 90°', 'limit'),
    ('Conveyor_E', 'Conveyor_E_Rotate0', 'E at 0°', 'limit'),
    ('Conveyor_E', 'Conveyor_E_Rotate90', 'E at 90°', 'limit'),
    ('Punch_FMS', 'Sensor_Up', 'Punch up', 'limit'),
    ('Punch_FMS', 'Sensor_Down', 'Punch down', 'limit'),
    ('Punch_FMS', 'Sensor_Forward', 'Punch forward', 'limit'),
    ('Punch_FMS', 'Sensor_Backward', 'Punch backward', 'limit'),
    ('Conveyor_A', 'Sensor_Product', 'Workpiece A', 'work'),
    ('Conveyor_B', 'Sensor_Product', 'Workpiece B', 'work'),
    ('Conveyor_C', 'Conveyor_C_Product', 'Workpiece C', 'work'),
    ('Conveyor_D', 'Sensor_Product', 'Workpiece D', 'work'),
    ('Conveyor_E', 'Conveyor_E_Product', 'Workpiece E', 'work'),
    ('Conveyor_F', 'Sensor_Product', 'Workpiece F', 'work'),
]


def offsets(se, kit, pin):
    g = se[(se.kit == kit) & (se.pin == pin)]
    out = []
    for state in (0, 1):
        ph = g[(g.source == 'physical') & (g.act == state)].t_ms.values
        vi = np.sort(g[(g.source == 'virtual') & (g.act == state)].t_ms.values)
        if not len(vi):
            continue
        for t in ph:
            j = np.argmin(np.abs(vi - t))
            if abs(vi[j] - t) <= 5000:
                out.append(vi[j] - t)
    return np.array(out)


def main(run, out):
    se = pd.read_csv(f'{run}/sensor_edges.csv')
    se['act'] = se.active
    inv = se.apply(lambda r: (r.kit, r.pin) in INVERTED and r.source == 'virtual', axis=1)
    se.loc[inv, 'act'] = 1 - se.loc[inv, 'active']

    data, labels, colors = [], [], []
    for kit, pin, label, grp in PINS:
        if (kit, pin) in EXCLUDED:
            continue
        d = offsets(se, kit, pin)
        data.append(d)
        labels.append(f'{label} (n={len(d)})')
        colors.append(BLUE if grp == 'limit' else ORANGE)
        print(f'{label:16s} n={len(d):4d} median={np.median(d):7.1f} P5={np.percentile(d,5):7.1f} P95={np.percentile(d,95):7.1f}')

    fig, ax = plt.subplots(figsize=(3.5, 3.4))
    pos = np.arange(len(data))[::-1]
    bp = ax.boxplot(data, positions=pos, vert=False, widths=0.6, whis=(5, 95), showfliers=False,
                    patch_artist=True, medianprops=dict(color='black', linewidth=1.0),
                    whiskerprops=dict(linewidth=0.7), capprops=dict(linewidth=0.7))
    for patch, c in zip(bp['boxes'], colors):
        patch.set(facecolor=c, alpha=0.75, edgecolor='#222', linewidth=0.7)
    ax.axvline(0, color=GREY, linewidth=0.8, linestyle='--', zorder=0)
    ax.set_yticks(pos)
    ax.set_yticklabels(labels)
    ax.set_xlabel('Virtual minus physical edge time (ms)')
    ax.grid(axis='y', visible=False)
    ax.legend(handles=[Patch(facecolor=BLUE, alpha=0.75, edgecolor='#222', label='Limit switches (relay-driven)'),
                       Patch(facecolor=ORANGE, alpha=0.75, edgecolor='#222', label='Workpiece sensors (physics)')],
              loc='upper center', bbox_to_anchor=(0.5, -0.16), ncol=1)
    fig.savefig(out + '.pdf')
    fig.savefig(out + '.png', dpi=200)
    print('saved', out)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
