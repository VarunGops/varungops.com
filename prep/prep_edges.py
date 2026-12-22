"""Build the neurons that reach in from the edges of the pages, from the H01 human cortex release.

Input (never committed): raw/104_proofread_neurons_swc/ (Shapson-Coe et al., Science 2024), CC BY 4.0.
Each is a proofread pyramidal cell: its largest connected piece, seen flat along the slice's thin axis, turned so its
long apical branch points into the page, and scaled so its reach is 1000. Twigs under 14 um are left off and the
lines are simplified. Nothing is added.

usage: prep_edges.py <swc_dir> <out.json>
"""
import collections, json, sys
import numpy as np

CELLS = ["1930502394", "4582188328", "4188575291", "3955003482"]


def children(par):
    kids = collections.defaultdict(list)
    for k, p in enumerate(par):
        if p >= 0: kids[int(p)].append(k)
    return kids


def order(par):
    kids, out, stack = children(par), [], [int(k) for k in np.flatnonzero(np.asarray(par) < 0)]
    while stack:
        k = stack.pop(); out.append(k); stack.extend(kids[k])
    return out


def prune(P, par, short):
    """Leave off end twigs shorter than `short`, measured from where they branch."""
    o, below = order(par), np.zeros(len(P))
    for k in reversed(o):                                        # the longest run below each node
        if par[k] >= 0: below[par[k]] = max(below[par[k]], below[k] + np.linalg.norm(P[k] - P[par[k]]))
    kids, keep = children(par), np.ones(len(P), bool)
    for k in o:
        p = par[k]
        if p < 0: continue
        run = below[k] + np.linalg.norm(P[k] - P[p])
        keep[k] = keep[p] and not (len(kids[p]) > 1 and run < short and run < max(below[p], 1e-9))
    return keep


def simplify(L, eps):
    if len(L) < 3: return L
    a, b = L[0], L[-1]; ab = b - a; n = np.linalg.norm(ab)
    d = np.linalg.norm(L - a, axis=1) if n == 0 else np.abs(ab[0] * (L[:, 1] - a[1]) - ab[1] * (L[:, 0] - a[0])) / n
    i = int(np.argmax(d))
    return np.array([a, b]) if d[i] <= eps else np.vstack([simplify(L[:i + 1], eps)[:-1], simplify(L[i:], eps)])


def choose_tips(P, par, keep, n=3, gap=190, least=700):
    """The ends that reach furthest in (+x), each at least `gap` from the others and `least` in."""
    kids = children(par); ends = [k for k in range(len(P)) if keep[k] and not any(keep[c] for c in kids[k])]
    out = []
    for k in sorted(ends, key=lambda k: -P[k, 0]):
        if P[k, 0] >= least and all(np.linalg.norm(P[k] - P[j]) >= gap for j in out): out.append(k)
        if len(out) == n: break
    return out


def lay(P, soma, target):
    v = target - soma; a = np.arctan2(v[1], v[0]); c, s = np.cos(-a), np.sin(-a)
    return (P - soma) @ np.array([[c, -s], [s, c]]).T


def d_of(L):
    L = np.round(L).astype(int); return "M" + "L".join(f"{x} {y}" for x, y in L)


def build(swc_dir, cell):
    from prep_neuron import read_frags
    f = max(read_frags(swc_dir, cell), key=lambda f: len(f["P"]))
    P, par, r = f["P"][:, :2], f["parent"], f["r"]
    soma = P[f["type"] == 3].mean(0); far = np.linalg.norm(P - soma, axis=1)
    tail = P[far > np.quantile(far, .97)]; tail = tail[np.linalg.norm(tail - tail[far[far > np.quantile(far, .97)].argmax()], axis=1) < far.max() * .45]
    keep = prune(P, par, 14.0)
    Q = lay(P, soma, tail.mean(0)); k = 1000 / Q[keep, 0].max(); Q = Q * k
    tips = choose_tips(Q, par, keep)
    kids = {a: [c for c in b if keep[c]] for a, b in children(par).items()}
    lines, stack = [], [(int(x), int(x)) for x in np.flatnonzero(par < 0)]
    while stack:                                                 # one line per stretch between branch points
        top, k0 = stack.pop(); run = [top] if top == k0 else [top, k0]
        while len(kids.get(run[-1], [])) == 1: run.append(kids[run[-1]][0])
        stack.extend((run[-1], c) for c in kids.get(run[-1], []))
        L = Q[run]
        if len(run) > 1 and L[:, 0].max() > -330: lines.append((float(np.median(r[run])), simplify(L, 1.6)))
    cut = np.quantile([w for w, _ in lines], [.4, .8]); groups = [[], [], []]
    for w, L in lines: groups[int(np.searchsorted(cut, w))].append(d_of(L))
    out = []
    for t in tips:
        up = [t]
        while par[up[-1]] >= 0 and np.linalg.norm(Q[up[-1]]) > 20: up.append(int(par[up[-1]]))
        # the piece may not be rooted at the cell body: go up from both ends and join where they meet
        s = int(np.argmin(np.linalg.norm(Q, axis=1))); a = [s]
        while par[a[-1]] >= 0: a.append(int(par[a[-1]]))
        full = [t]
        while par[full[-1]] >= 0: full.append(int(par[full[-1]]))
        at = {n: i for i, n in enumerate(a)}; m = next(i for i, n in enumerate(full) if n in at)
        way = a[:at[full[m]] + 1] + full[:m][::-1]
        out.append({"x": int(round(Q[t, 0])), "y": int(round(Q[t, 1])), "d": d_of(simplify(Q[way], 1.2))})
    out.sort(key=lambda t: t["y"])
    return {"id": cell, "paths": ["".join(g) for g in groups], "tips": out,
            "top": int(Q[keep & (Q[:, 0] > 0), 1].min()), "bottom": int(Q[keep & (Q[:, 0] > 0), 1].max())}


if __name__ == "__main__":
    cells = [build(sys.argv[1], c) for c in CELLS]
    json.dump(cells, open(sys.argv[2], "w"), separators=(",", ":"))
    for c in cells: print(c["id"], [len(p) for p in c["paths"]], [(t["x"], t["y"], len(t["d"])) for t in c["tips"]], c["top"], c["bottom"])
