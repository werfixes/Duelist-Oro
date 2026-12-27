const nodes = {
  "62406": {
    "name": "Накопление славы (Glory Generation)",
    "link": [
      "7040",
      "52121"
    ],
    "text": "Skills which require Glory generate 1 Glory every 2 seconds"
  },
  "7040": {
    "name": "Блистательное появление (Glorious Entrance)",
    "link": [
      "60949",
      "62406"
    ],
    "text": "Grants Skill: Liberator's Chariot · Build Glory by Attacking enemies. When you have maximum Glory, you may Channel to ride into battle on the Liberator's Chariot, causing significant Stun buildup and exploding when crashing into obstacles. Provides a Banner Aura while Channelling which is placed when the charge ends. The speed of this Skill is affected by movement speed instead of Attack speed."
  },
  "60949": {
    "name": "Накопление славы (Glory Generation)",
    "link": [
      "39383",
      "7040"
    ],
    "text": "Skills which require Glory generate 1 Glory every 2 seconds"
  },
  "52121": {
    "name": "Во главе похода (Lead the Crusade)",
    "link": [
      "62406",
      "30474"
    ],
    "text": "Skills which require Glory generate 3 Glory every 2 seconds",
    "variants": {
      "48839": "15% more Damage while a single Rare or Unique enemy is in your Presence · 15% less Damage taken while Surrounded",
      "996": "15% more Damage while Surrounded · 15% less Damage taken while a single Rare or Unique enemy is in your Presence"
    }
  },
  "30474": {
    "name": "Область действия знамён (Banner Area)",
    "link": [
      "36189",
      "52121"
    ],
    "text": "Banner Skills have 15% increased Area of Effect"
  },
  "36189": {
    "name": "Знаменосец (Bannerlord)",
    "link": [
      "3731",
      "30474"
    ],
    "text": "",
    "variants": {
      "20710": "Grants Skill: Maraketh Standard · Your placed Banners periodically kick up Whirlwinds, Slowing enemies and Blinding them in its area of effect. Entering or leaving the Whirlwind collapses it, dealing damage, causing Knockback and Buffing nearby Allies.",
      "21650": "Grants Skill: Karui Standard · Your placed Banners periodically thrust Earthen protrusions from the ground. Warcries performed near these protrusions will cause them to shatter, Slamming surrounding enemies and Buffing nearby Allies.",
      "44073": "Grants Skill: Vaal Standard · Your placed Banners periodically forms fields of Blood Ground, dealing damage over time to enemies in its area of effect, and Buffing Allies that enter them for a short time.",
      "55212": "Grants Skill: Ezomyte Standard · Your placed Banners apply the socketed Curse Skill to any enemies within their area.",
      "4106": "Grants Skill: Kalguuran Standard · Your placed Banners periodically mark the ground with runes. These Runemarks explode when enemies approach dealing Attack damage that is not based on your Weapon's damage, applying Electrocution Buildup, and Buffing nearby Allies."
    }
  },
  "3731": {
    "name": "Длительность знамён (Banner Duration)",
    "link": [
      "39383",
      "36189"
    ],
    "text": "Banner Skills have 25% increased Duration"
  },
  "39210": {
    "name": "Долг чести (Honourbound)",
    "link": [
      "55891",
      "60122"
    ],
    "text": "Gain 4 Valour every 2 seconds while a Rare or Unique monster is in your Presence · Gain 4 Valour per 10 Glory consumed · Grants Skill: Honourbound Blade · Generate Valour in combat to become Honourbound, causing your Strikes to consume Valour to launch forward Waves of Justice."
  },
  "55891": {
    "name": "Броня и уклонение (Armour and Evasion)",
    "link": [
      "39383",
      "39210"
    ],
    "text": "15% increased Armour and Evasion Rating"
  },
  "60122": {
    "name": "Броня и уклонение (Armour and Evasion)",
    "link": [
      "39210",
      "14460"
    ],
    "text": "15% increased Armour and Evasion Rating"
  },
  "52006": {
    "name": "Уважаемый наставник (Esteemed Mentor)",
    "link": [
      "15395"
    ],
    "text": "Grants Skill: Summon Squire · Summon a Reviving Companion to aid you in combat. Your Squire can be given equipment in the Skills Panel and will use socketed Skills."
  },
  "60095": {
    "name": "Благочестивый бастион (Righteous Bastion)",
    "link": [
      "19198"
    ],
    "text": "Gain Guard for 4 seconds equal to 25% of Damage Blocked"
  },
  "19198": {
    "name": "Блок (Block)",
    "link": [
      "39383",
      "60095"
    ],
    "text": "8% increased Block chance"
  },
  "15395": {
    "name": "Урон компаньонов (Companion Damage)",
    "link": [
      "52006",
      "39383"
    ],
    "text": "Companions deal 15% increased Damage"
  },
  "39383": {
    "name": "Рыцарь (Knight)",
    "link": [
      "55891",
      "3731",
      "60949",
      "15395",
      "19198"
    ],
    "text": ""
  },
  "14460": {
    "name": "Верность клятве (Oathsworn)",
    "link": [
      "60122"
    ],
    "text": "When you become Honourbound, gain a random non-damaging Shrine buff for 20 seconds"
  },
  "52449": {
    "name": "Forged in Pain (RU не звірено)",
    "link": [
      "635"
    ],
    "text": "Molten Eruptions grant Redblade-Forged on Hit",
    "requires": "19007"
  },
  "15479": {
    "name": "Heat Mirage (RU не звірено)",
    "link": [
      "635"
    ],
    "text": "Consuming Redblade-Forged causes a Forged Mirage to Echo the Strike",
    "requires": "19007"
  },
  "29066": {
    "name": "Из пепла (From the Ashes)",
    "link": [
      "635"
    ],
    "text": "Ignites you inflict spread to other Enemies that stay within 1.5 metres for 0.5 seconds",
    "requires": "19007"
  },
  "15234": {
    "name": "Расплавленное приношение (Molten Offering)",
    "link": [
      "635"
    ],
    "text": "Gain added Fire Attack damage equal to 30% of thrown weapon's Fire damage",
    "requires": "19007"
  },
  "40578": {
    "name": "Myriad Flurry (RU не звірено)",
    "link": [
      "635"
    ],
    "text": "Create 3 Tempests with 40% less Durability Tempests no longer copy Projectiles",
    "requires": "19993"
  },
  "26959": {
    "name": "Камнепад (Avalanche)",
    "link": [
      "635"
    ],
    "text": "Tempests destroyed by Projectiles Trigger Icy Slam under enemies within their radius",
    "requires": "19993"
  },
  "54987": {
    "name": "Единство с зимой (One with Winter)",
    "link": [
      "635"
    ],
    "text": "Freeze you inflict can be Consumed +1 times before being removed",
    "requires": "19993"
  },
  "38214": {
    "name": "Милость горы (Mountain's Favour)",
    "link": [
      "635"
    ],
    "text": "Gain added Cold Attack damage equal to 30% of thrown weapon's Cold damage",
    "requires": "19993"
  },
  "2349": {
    "name": "Deadly Current (RU не звірено)",
    "link": [
      "635"
    ],
    "text": "Brinerot Arc Chains an additional time · Conduit of the Stormy Seas creates two Conduits",
    "requires": "20051"
  },
  "5252": {
    "name": "Удар молнии (Lightning Strikes)",
    "link": [
      "635"
    ],
    "text": "Conduit of the Stormy Seas also Triggers Brinerot Arc when you use a Strike within its radius",
    "requires": "20051"
  },
  "9029": {
    "name": "Повелитель бури (The Storm Lord)",
    "link": [
      "635"
    ],
    "text": "Lightning damage from Hits does not Contribute to Shock Chance · Lightning damage from Hits Contributes to Electrocution Buildup · Targets you Electrocute are Shocked",
    "requires": "20051"
  },
  "62321": {
    "name": "Благословение Тсоаты (Tsoatha's Blessing)",
    "link": [
      "635"
    ],
    "text": "Gain added Lightning Attack damage equal to 30% of thrown weapon's Lightning damage",
    "requires": "20051"
  },
  "635": {
    "name": "Уроки войны (Lessons in War)",
    "link": [
      "52449",
      "15479",
      "29066",
      "15234",
      "40578",
      "26959",
      "54987",
      "38214",
      "2349",
      "5252",
      "9029",
      "62321",
      "42459"
    ],
    "text": "Select a Skill learned from your time with a Warband Enables a set of passives associated with the selected Skill",
    "variants": {
      "19007": "Grants Skill: Forge of the Molten One · Superheat your weapon and hurl it at the target location, encapsulating it in a molten sphere. Standing near the sphere periodically grants you Redblade-Forged, which is Consumed by your Strikes to unleash a fiery flare. Slams that hit the sphere cause an eruption of lava. Reusing this Skill recalls your weapon.",
      "19993": "Grants Skill: Tempest of the Snowy Peaks · Coat your weapon in frost and hurl it at the target location, enveloping it in an icy Tempest. Arrows, thrown Spears, and Crossbow bolts that touch the Tempest are copied and Trigger a burst of ice at the end of their flight. Slamming the Tempest Triggers bursts of ice under nearby enemies. Reusing this Skill recalls your weapon. Returning or Chaining Projectiles cannot be copied.",
      "20051": "Grants Skill: Conduit of the Stormy Seas · Charge your weapon and hurl it at the target location, creating an electrified Conduit. Striking the Conduit Triggers Living Conduits to emerge and fire lightning bolts at enemies. Arrows, thrown Spears, and Crossbow bolts that pass through the Conduit cause it to Trigger deadly Brinerot Arcs. Reusing this Skill recalls your weapon."
    }
  },
  "49874": {
    "name": "Артефакты каруи (Karui Artefacts)",
    "link": [
      "34566"
    ],
    "text": "+200 to maximum Life · Attacks gain added Physical damage equal to 15% of their Life Cost · Using a Mana Flask grants Guard equal to 100% of Flask's recovery amount for 4 seconds",
    "option": "34566"
  },
  "1718": {
    "name": "Артефакты ваал (Vaal Artefacts)",
    "link": [
      "34566"
    ],
    "text": "10% chance to Aggravate Bleeding on targets you Hit with Attacks · Martial Weapons have 30% reduced Attribute Requirements · Life Leech recovers based on your Fire damage as well as Physical damage",
    "option": "34566"
  },
  "37": {
    "name": "Артефакты маракетов (Maraketh Artefacts)",
    "link": [
      "34566"
    ],
    "text": "Cold Damage from Hits also Contributes to Flammability and Ignite Magnitudes · Hits from your Sand Disks inflict 1 Wind Blade · 15% increased Strength",
    "option": "34566"
  },
  "27144": {
    "name": "Урон от атак (Attack Damage)",
    "link": [
      "30726",
      "34566"
    ],
    "text": "15% increased Attack Damage"
  },
  "1276": {
    "name": "Броня и уклонение (Armour and Evasion)",
    "link": [
      "30726",
      "57008"
    ],
    "text": "15% increased Armour and Evasion Rating"
  },
  "57008": {
    "name": "Defensive Styles (RU не звірено)",
    "link": [
      "1276"
    ],
    "text": "",
    "variants": {
      "60964": "Prevent 0.5% of Life Loss from Hits per Rage, up to a maximum of 50%, then lose that much Life over 4 seconds · 30% less effects of Rage",
      "14514": "Life Leech can Overflow maximum Life · 80% less amount of Life Leeched while on Full Life",
      "25284": "Deflect Hits you take if you haven't Deflected Recently · Deflecting grants a Frenzy Charge if you haven't Deflected Recently"
    }
  },
  "30726": {
    "name": "Formative Years (RU не звірено)",
    "link": [
      "45394",
      "1276",
      "27144"
    ],
    "text": "Select a clever trick learned in your youth",
    "variants": {
      "19496": "Grants Skill: Blades of the Blackguard · Your Blackguard training showed you the power of shocking brutality. Your Slams Trigger Blades of the Blackguard to erupt at their target location, dealing damage to nearby targets. These blades can be charged with Chaining Lightning beams, causing them to fire their own periodic Chain Lightning.",
      "49529": "Grants Skill: Blood of the Arena · Your formative years were bathed in blood. Your Physical Hits cause Blood Loss, and Leech Life based on the target's Blood Loss.",
      "52303": "Grants Skill: Sand of the Dunes · Barely scraping a living surrounded by the sands of a harsh desert has taught you many tricks. Trigger a Sand Disk when you Heavy Stun a target."
    }
  },
  "34566": {
    "name": "Традиции боя (Traditions of Combat)",
    "link": [
      "49874",
      "1718",
      "37",
      "27144"
    ],
    "text": "Choose a culture from which to learn and unlock passive benefits",
    "variants": {
      "49874": "Артефакты каруи (Karui Artefacts) · +200 to maximum Life · Attacks gain added Physical damage equal to 15% of their Life Cost · Using a Mana Flask grants Guard equal to 100% of Flask's recovery amount for 4 seconds",
      "1718": "Артефакты ваал (Vaal Artefacts) · 10% chance to Aggravate Bleeding on targets you Hit with Attacks · Martial Weapons have 30% reduced Attribute Requirements · Life Leech recovers based on your Fire damage as well as Physical damage",
      "37": "Артефакты маракетов (Maraketh Artefacts) · Cold Damage from Hits also Contributes to Flammability and Ignite Magnitudes · Hits from your Sand Disks inflict 1 Wind Blade · 15% increased Strength"
    }
  },
  "45394": {
    "name": "Броня и уклонение (Armour and Evasion)",
    "link": [
      "30726",
      "62386"
    ],
    "text": "15% increased Armour and Evasion Rating"
  },
  "62386": {
    "name": "Мастер оружия (Master at Arms)",
    "link": [
      "42459",
      "45394",
      "34463"
    ],
    "text": ""
  },
  "42459": {
    "name": "Скорость атаки (Attack Speed)",
    "link": [
      "635",
      "62386"
    ],
    "text": "4% increased Attack Speed"
  },
  "34463": {
    "name": "Очки пассивных умений (Passive Points)",
    "link": [
      "62386",
      "50042"
    ],
    "text": "Grants 1 Passive Skill Point"
  },
  "32805": {
    "name": "Weapon Mastery: Ruin (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "Strikes deal Splash Damage · Generate 1 Glory when you kill an enemy · Warcries Empower an additional Attack",
    "option": "50042"
  },
  "46444": {
    "name": "Weapon Mastery: Determination (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "Intimidate enemies in your Presence on kill · Parried Debuff lasts for an additional +1 second · Your Strikes are Vampirically Boosted once every 6 seconds",
    "option": "50042"
  },
  "50042": {
    "name": "Manifold Master (RU не звірено)",
    "link": [
      "34463",
      "32805",
      "46444",
      "18262",
      "49122",
      "13437",
      "18378",
      "8478"
    ],
    "text": "Gain an additional Weapon Set Select 1 free Weapon Mastery for each Weapon Set · Martial Weapons have 20% reduced Attribute Requirements · 6 Passive Skill Points become Weapon Set Skill Points",
    "variants": {
      "32805": "Weapon Mastery: Ruin (RU не звірено) · Strikes deal Splash Damage · Generate 1 Glory when you kill an enemy · Warcries Empower an additional Attack",
      "46444": "Weapon Mastery: Determination (RU не звірено) · Intimidate enemies in your Presence on kill · Parried Debuff lasts for an additional +1 second · Your Strikes are Vampirically Boosted once every 6 seconds",
      "49122": "Weapon Mastery: Pinpoint (RU не звірено) · 20% more Ignite duration · 20% increased Cooldown Recovery Rate · 20% less Movement Speed Penalty from using Skills while moving",
      "18378": "Weapon Mastery: Bombardment (RU не звірено) · Repeatable Attacks have 20% chance to Repeat an additional time · Projectiles have 50% additional chance to Chain · Targets can be affected by +1 of your Poisons at the same time",
      "13437": "Weapon Mastery: Conviction (RU не звірено) · 20% of Blood Loss on enemies Leeched as Life on Killing Blow · Physical Damage with Hits is Lucky · Final Strikes can be performed twice in succession",
      "18262": "Weapon Mastery: Consideration (RU не звірено) · +15% to Block chance · 10% increased Spirit · Fissures Branch an additional time",
      "8478": "Weapon Mastery: Malice (RU не звірено) · Hits with Empowered Attacks Impale · Ambushing Hits inflict Corrupted Blood equal to 30% of Damage · +5 to Maximum Darkness"
    }
  },
  "49122": {
    "name": "Weapon Mastery: Pinpoint (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "20% more Ignite duration · 20% increased Cooldown Recovery Rate · 20% less Movement Speed Penalty from using Skills while moving",
    "option": "50042"
  },
  "18378": {
    "name": "Weapon Mastery: Bombardment (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "Repeatable Attacks have 20% chance to Repeat an additional time · Projectiles have 50% additional chance to Chain · Targets can be affected by +1 of your Poisons at the same time",
    "option": "50042"
  },
  "13437": {
    "name": "Weapon Mastery: Conviction (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "20% of Blood Loss on enemies Leeched as Life on Killing Blow · Physical Damage with Hits is Lucky · Final Strikes can be performed twice in succession",
    "option": "50042"
  },
  "18262": {
    "name": "Weapon Mastery: Consideration (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "+15% to Block chance · 10% increased Spirit · Fissures Branch an additional time",
    "option": "50042"
  },
  "8478": {
    "name": "Weapon Mastery: Malice (RU не звірено)",
    "link": [
      "50042"
    ],
    "text": "Hits with Empowered Attacks Impale · Ambushing Hits inflict Corrupted Blood equal to 30% of Damage · +5 to Maximum Darkness",
    "option": "50042"
  }
};
