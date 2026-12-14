> **Summary.** The hub Market (`tools/quests/market.jsonc`, order 23) as of P11 lote L21: emerald shop offers by act, and the Island Contracts, repeatable bulk orders that pay emeralds and time savers once per team per real hour. Prices, income bounds and reasons are here; decisions D-033 (shop), D-087 (contracts) and D-210 (the Act 5 additions). Balanced on paper, not playtested [unverified in game].

# Hub Market

## Why it exists
Emeralds melt from witches in act 2 (the trade good of the pack). The shop turns them into keys, rare templates and cosmetics, never raw power and never metal. The contracts give factories a customer: a reason to automate past what the island itself needs. Both are FTB Quests repeatable quests, so there is no coin mod and nothing to install.

## Shop offers
Each offer is a repeatable quest that consumes emeralds. Rows by act; an offer opens with the act quest named.

| Offer | Price | Opens with | Row |
|---|---|---|---|
| Name tag, saddle, globe banner pattern | 6, 10, 8 | `act2_smeltery/hungry` | y 0 |
| Basic dungeon key (team) | 24 | `act2_smeltery/foundry` | y 2 |
| 2 ghast tears | 12 | `act4_nether/crossing` | y 3.5 |
| Blaze gate pearl (P11-L23, D-232; was at the foundry) | 16 | `act4_nether/blaze_rods` | x 3, y 3.5 |
| Advanced key (team; P11-L23, D-232; was at `deep_key`) | 32 | `act4_nether/advanced_key` | x 4, y 3.5 |
| Burning key (team) | 40 | `act5_blaze/deep_key` | y 5 |
| Netherite upgrade template | 48 | `act5_blaze/ancient_forge` | y 5 |
| Rib armor trim, Pigstep | 16, 20 | `act5_blaze/white_hot` | y 5 |
| 4 blaze cakes | 12 | `act5_blaze/blood_calls_blood` | x 7, y 5 |
| Magma Tide gate pearl (P11-L21) | 20 | `act5_blaze/magma_tide` | x 8, y 5 |
| Burning ashes (P11-L21) | 24 | `act5_blaze/ignis` | x 9, y 5 |
| Shulker shell | 24 | `act6_end/shulker` | y 6.5 |

L9 added the ghast tears (sockets and embers when ghasts cry over the lava sea), blaze cakes (the bridge until a straw burner drinks blood) and one shulker shell (a stuck team still needs one for the press or a box). The three key offers point to the [Dungeons hub](hub-dungeons.md) delves, which trade dungeon spoils for the same keys; burning-key chests now pay act V loot (D-093).

## Island Contracts
Repeatable quests with `cooldown: 3600` (FTB Quests `repeat_cooldown`, seconds, counted from the team's claim). Tasks consume what they ask for; a Task Screen (`ftbquests:screen_1`, its stock recipe: eight stone around a book) takes items from funnels and chutes, fluids from pipes and FE from connectors, so a factory can deliver unattended. The hub quest "Island Contracts" teaches the screen and gives one back.

| Contract | Asks | Pays | Opens with | Row |
|---|---|---|---|---|
| Iron | 256 iron ingots | 12 emeralds, 50 XP | `act2_smeltery/iron` | act 2, y 8 |
| Andesite | 512 andesite alloy | 12 emeralds, 32 shafts, 16 cogwheels | `act2_smeltery/mixer` | act 2 |
| Bread | 256 bread | 8 emeralds, 32 bone meal | the contracts quest | act 2 |
| Steaks | 128 cooked beef | 10 emeralds, 16 leather | `act2_smeltery/fan` | act 2 |
| Brass | 512 brass sheets | 24 emeralds, 8 electron tubes | `act3_slime_brass/brass` | act 3, y 9.5 |
| Slime | 256 slime balls | 12 emeralds, 150 XP | `act3_slime_brass/slime_ball` | act 3 |
| Cobalt | 128 cobalt ingots | 24 emeralds, 2 ghast tears | `act4_nether/cobalt_ingot` | act 4, y 11 |
| Amethyst bronze | 128 ingots | 20 emeralds, 16 lapis | `act4_nether/amethyst_bronze` | act 4 |
| Manyullyn | 64 ingots | 32 emeralds, netherite upgrade template | `act5_blaze/manyullyn` | act 5, y 12.5 |
| Blazing blood | 32,000 mb (fluid task) | 24 emeralds, 4 blaze cakes | `act5_blaze/blood_calls_blood` | act 5 |
| Power | 10,000,000 FE (energy task) | 20 emeralds, 4 copper spools | `act5_blaze/alternator` | act 5 |
| Power bank (P10-L15) | 100,000,000 FE (energy task) | 28 emeralds, 4 capacitors | `act5_blaze/energy_core` | act 5, x 5 |
| Precision (P11-L21) | 64 precision mechanisms | 28 emeralds, 8 brass casings | `act5_blaze/precision` | act 5, x 6 |
| Experience (P11-L21) | 10,000 mb liquid experience (fluid task) | 16 emeralds, 16 lapis | `act5_blaze/liquid_xp` | act 5, x 7 |
| Fluix | 256 fluix crystals | 32 emeralds, 8 charged certus | `act6_end/fluix` | act 6, y 14 |

Food uses vanilla food only: farmer's food belongs to lote L5 and is not on main.

P11-L21 (D-210) gave Act 5 a buyer for its two automated lines: the sequenced precision line (the Act 5 quest asks for 16, the contract for 64, about an hour of one line on its own power) and the Create: Enchantment Industry experience drain (10 buckets, about an hour of a mob farm or a few gateway runs) [inferred; untested in game]. The pearl offer bootstraps a team with no magma cream yet; the ashes offer lets a team rematch Ignis without farming ignited revenants.

### Bounds
- **Income cap.** With every contract open and filled each hour a team earns at most 302 emeralds per hour (258 before P11-L21 added the precision and experience contracts, 230 before P10-L15 added the power bank), about six netherite templates' worth; a team in act 2 can reach 42. Emeralds buy only the shop above, so the cap bounds the whole economy [inferred from the tables].
- **No metal printing.** Contracts consume goods; no reward is a metal the team could not already make, except the netherite template, which the Ancient Forge also gives and smithing copies.
- **Effort.** Each order is sized at about one hour of an act-appropriate machine: a mixer on a cobblestone generator, a press at the end of a brass line, one alternator at full speed (480 FE/t at max RPM gives 10 M FE in about 17 minutes); the power bank contract asks for four alternators (100 M FE in about 43 minutes) or a Draconic energy core charged in advance [inferred from mod defaults; untested in game].
- **Teams.** Repeatables are per team; members share progress and the cooldown.

## Open risks
- Task screens and cooldowns are read from FTB Quests 2001.4.22 source, not seen in a client [unverified in game].
- Contract sizes and the one-hour cooldown need a playtest with a real team.
- Witch emeralds plus contracts may make the shop too cheap late; prices can rise without touching contracts.
