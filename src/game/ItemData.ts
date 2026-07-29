export enum ItemCategory {
  Items = 'items',
  Medicine = 'medicine',
  KeyItems = 'keyItems'
}

export interface Item {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
}

export const ITEM_DATABASE: Record<string, Item> = {
  
  "great_orb": {
    id: "great_orb",
    name: "Great Orb",
    description: "A good device for capturing wild Soul Wolves. 1.5x catch rate.",
    category: ItemCategory.Items
  },
  "ultra_orb": {
    id: "ultra_orb",
    name: "Ultra Orb",
    description: "An ultra-performance device for capturing wild Soul Wolves. 2x catch rate.",
    category: ItemCategory.Items
  },
  "master_orb": {
    id: "master_orb",
    name: "Master Orb",
    description: "The ultimate device. Catches any wild Soul Wolf without fail.",
    category: ItemCategory.Items
  },
  "hyper_patch": {
    id: "hyper_patch",
    name: "Hyper Patch",
    description: "Restores 500 CI to a single Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "max_patch": {
    id: "max_patch",
    name: "Max Patch",
    description: "Fully restores CI to a single Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "full_restore": {
    id: "full_restore",
    name: "Full Restore",
    description: "Fully restores CI and cures any status condition.",
    category: ItemCategory.Medicine
  },
  "paralyze_heal": {
    id: "paralyze_heal",
    name: "Lag Heal",
    description: "Cures a Lagged (Paralyzed) Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "burn_heal": {
    id: "burn_heal",
    name: "Burn Heal",
    description: "Cures a Burned Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "ice_heal": {
    id: "ice_heal",
    name: "Frozen Heal",
    description: "Cures a Frozen Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "awakening": {
    id: "awakening",
    name: "Awakening",
    description: "Wakes up a Sleeping Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "full_heal": {
    id: "full_heal",
    name: "Full Heal",
    description: "Cures any status condition on a Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "repel": {
    id: "repel",
    name: "Repel",
    description: "Prevents weak wild Soul Wolves from appearing for 100 steps.",
    category: ItemCategory.Items
  },
  "super_repel": {
    id: "super_repel",
    name: "Super Repel",
    description: "Prevents weak wild Soul Wolves from appearing for 200 steps.",
    category: ItemCategory.Items
  },
  "max_repel": {
    id: "max_repel",
    name: "Max Repel",
    description: "Prevents weak wild Soul Wolves from appearing for 250 steps.",
    category: ItemCategory.Items
  },
  "escape_rope": {
    id: "escape_rope",
    name: "Escape Rope",
    description: "Use it to escape from caves or dungeons instantly.",
    category: ItemCategory.Items
  },

  "potion": {
    id: "potion",
    name: "Chain Patch",
    description: "Restores 50 CI to a single Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "super_potion": {
    id: "super_potion",
    name: "Chain Bandage",
    description: "Restores 200 CI to a single Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "antidote": {
    id: "antidote",
    name: "Slashing Antidote",
    description: "Cures a Rugged Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "pokeball": {
    id: "pokeball",
    name: "Basic Orb",
    description: "A device for capturing wild Soul Wolves.",
    category: ItemCategory.Items
  },
  "parcel": {
    id: "parcel",
    name: "Prof's Parcel",
    description: "A package for Prof. Cronos.",
    category: ItemCategory.KeyItems
  },
  "bicycle": {
    id: "bicycle",
    name: "Bicycle",
    description: "A foldable bike that lets you move twice as fast.",
    category: ItemCategory.KeyItems
  },
  "pokedex": {
    id: "pokedex",
    name: "Chain Link",
    description: "A digital encyclopedia of Soul Wolves.",
    category: ItemCategory.KeyItems
  },
  "consensus_reset": {
    id: "consensus_reset",
    name: "Consensus Reset",
    description: "Cures a Forked (confused) Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "full_ledger_reset": {
    id: "full_ledger_reset",
    name: "Full Ledger Reset",
    description: "Fully restores CI and cures Bad Block corruption (or any status) on one Soul Wolf.",
    category: ItemCategory.Medicine
  },
  "revive": {
    id: "revive",
    name: "Revival Code",
    description: "Revives a fainted Soul Wolf with half its CI restored.",
    category: ItemCategory.Medicine
  },
  "max_revive": {
    id: "max_revive",
    name: "Max Revival Code",
    description: "Revives a fainted Soul Wolf with its CI fully restored.",
    category: ItemCategory.Medicine
  },
  "liquidity_shard": {
    id: "liquidity_shard",
    name: "Liquidity Shard",
    description: "A shard humming with cross-chain energy. Triggers Ascension in certain Flow- and Nexus-type Soul Wolves.",
    category: ItemCategory.KeyItems
  },
  "validators_crest": {
    id: "validators_crest",
    name: "Validator's Crest",
    description: "A crest earned through proof of work. Triggers Ascension in certain Work- and Stake-type Soul Wolves.",
    category: ItemCategory.KeyItems
  },
  "oracle_lens": {
    id: "oracle_lens",
    name: "Oracle Lens",
    description: "A lens that reveals hidden truths. Triggers Ascension in certain Oracle- and Faith-type Soul Wolves.",
    category: ItemCategory.KeyItems
  },
  "data_fragment": {
    id: "data_fragment",
    name: "Data Fragment",
    description: "A fragment of raw, uncompressed data. Triggers Ascension in certain Data- and Ledger-type Soul Wolves.",
    category: ItemCategory.KeyItems
  },
  "void_crystal": {
    id: "void_crystal",
    name: "Void Crystal",
    description: "A rare, unstable crystal. Used by Soul Wolves that resonate with the Void to ascend.",
    category: ItemCategory.KeyItems
  }
};
