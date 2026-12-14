> **Summary.** Offline models of the archipelago density functions: a port of vanilla `NormalNoise` with vanilla 4 x 8 x 4 cell interpolation. `islets.py` counts the islets of `rocks.json` and the gap between river water and islet columns; `stones.py` checks the Commons stepping stones (D-360, D-361). Run them on rotom, never on primarina.

# Terrain models

Run from this folder on rotom:

```sh
nix shell --impure --expr 'with import (builtins.getFlake "nixpkgs") {}; python3.withPackages (p: [p.numpy p.scipy])' -c \
  python3 islets.py '{"thr":0.73,"first":-7,"amps":[1.0,0.6],"yscale":2.0,"ylo":40,"yhi":230,"seeds":[1,2,3]}'
nix shell ... -c python3 islets.py '{"gap":true,"seeds":[1,2,3,4,5]}'
nix shell ... -c python3 stones.py
```

- Seeds are the model's own random permutations, not world seeds: the shape statistics match, the exact maps do not.
- Keep the formulas in step with the JSON in `kubejs/data/starcrumbs/worldgen/density_function/archipelago/` after every change, then re-run and record the numbers in [world-terrain.md](../../../docs/knowledge/world-terrain.md).
- One seed of `islets.py` takes about 80 s; `stones.py` about 60 s for three seeds.
