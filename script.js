/**
 * ============================================================================
 * 1. SOUND ENGINE (Tone.js Procedural Synthesizer - No External Audio Files)
 * ============================================================================
 */
const SoundEngine = {
    enabled: true,
    initialized: false,
    synth: null,
    polySynth: null,
    bgmLoop: null,
    lastTime: 0,

    nextTime(offset = 0) {
        const now = Tone.now() + offset;
        if (now <= this.lastTime) {
            this.lastTime += 0.02;
        } else {
            this.lastTime = now;
        }
        return this.lastTime;
    },

    async init() {
        if (this.initialized) return;
        try {
            await Tone.start();
            this.synth = new Tone.Synth({
                oscillator: { type: 'triangle' },
                envelope: { attack: 0.02, decay: 0.15, sustain: 0.1, release: 0.4 }
            }).toDestination();
            this.synth.volume.value = -8;

            this.polySynth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: 'sine' },
                envelope: { attack: 0.6, decay: 0.8, sustain: 0.4, release: 1.5 }
            }).toDestination();
            this.polySynth.volume.value = -22;

            const chords = [
                ['C4', 'E4', 'G4', 'B4'],
                ['A3', 'C4', 'E4', 'G4'],
                ['F3', 'A3', 'C4', 'E4'],
                ['G3', 'B3', 'D4', 'F4']
            ];
            let step = 0;
            this.bgmLoop = new Tone.Loop((time) => {
                if (this.enabled && this.polySynth) {
                    this.polySynth.triggerAttackRelease(chords[step % chords.length], '2n', time);
                    step++;
                }
            }, '2n');

            Tone.Transport.bpm.value = 75;
            Tone.Transport.start();
            this.bgmLoop.start(0);
            this.initialized = true;
        } catch (e) {
            console.warn("Audio init deferred until user interaction");
        }
    },

    playClick() {
        if (!this.enabled) return;
        this.init();
        if (this.synth) {
            try {
                this.synth.triggerAttackRelease('C6', '32n', this.nextTime());
            } catch (e) {}
        }
    },

    playAction(type) {
        if (!this.enabled) return;
        this.init();
        if (!this.synth) return;
        try {
            if (type === 'feed') {
                this.synth.triggerAttackRelease('E5', '16n', this.nextTime());
                this.synth.triggerAttackRelease('G5', '16n', this.nextTime(0.08));
            } else if (type === 'play') {
                this.synth.triggerAttackRelease('C5', '16n', this.nextTime());
                this.synth.triggerAttackRelease('E5', '16n', this.nextTime(0.07));
                this.synth.triggerAttackRelease('G5', '16n', this.nextTime(0.07));
                this.synth.triggerAttackRelease('C6', '8n', this.nextTime(0.07));
            } else if (type === 'pet') {
                this.synth.triggerAttackRelease('A5', '8n', this.nextTime());
                this.synth.triggerAttackRelease('C6', '8n', this.nextTime(0.12));
            } else if (type === 'coin') {
                this.synth.triggerAttackRelease('B5', '32n', this.nextTime(0.05));
                this.synth.triggerAttackRelease('E6', '16n', this.nextTime(0.06));
            } else if (type === 'levelup') {
                ['C5', 'E5', 'G5', 'B5', 'C6'].forEach((n, i) => {
                    this.synth.triggerAttackRelease(n, '16n', this.nextTime(i === 0 ? 0.05 : 0.08));
                });
            }
        } catch (e) {}
    }
};

/**
 * ============================================================================
 * 2. PET DATABASE & SHOP CATALOG
 * ============================================================================
 */
const PET_SPECIES = {
    luna: {
        id: 'luna',
        name: 'Luna',
        emoji: '🐉',
        title: 'Сыйкырдуу ажыдаар',
        desc: 'Сыйкырдуу кызгылт көк ажыдаар. Жылдыз чаңын чачып, кристалл энергиясы менен азыктанат.',
        primaryColor: 0x9b30ff,
        secondaryColor: 0xff66cc,
        eyeColor: 0x00f3ff,
        hasWings: true,
        earType: 'horns'
    },
    fluffy: {
        id: 'fluffy',
        name: 'Fluffy',
        emoji: '🐱',
        title: 'Канаттуу мышык',
        desc: 'Сүйкүмдүү канаттуу мышык. Абдан жумшак, эркелегенди жана булуттарда учканды жакшы көрөт.',
        primaryColor: 0xffb7e2,
        secondaryColor: 0xffffff,
        eyeColor: 0x7b2cbf,
        hasWings: true,
        earType: 'cat'
    },
    nova: {
        id: 'nova',
        name: 'Nova',
        emoji: '🐰',
        title: 'Жарык коён',
        desc: 'Жарык чыгаруучу коён. Караңгыда неон нурларын чачып, ылдам секирет.',
        primaryColor: 0x00f3ff,
        secondaryColor: 0xe0fbfc,
        eyeColor: 0xff007f,
        hasWings: false,
        earType: 'bunny'
    },
    shadow: {
        id: 'shadow',
        name: 'Shadow',
        emoji: '🐺',
        title: 'Кара карышкыр',
        desc: 'Фантастикалык кара карышкыр. Кожоюнун коргогон кайраттуу жана сырдуу шерик.',
        primaryColor: 0x1e1b2e,
        secondaryColor: 0x7209b7,
        eyeColor: 0xff2a85,
        hasWings: false,
        earType: 'wolf'
    },
    aqua: {
        id: 'aqua',
        name: 'Aqua',
        emoji: '🐬',
        title: 'Суу жандыгы',
        desc: 'Суу дүйнөсүнүн сыйкырдуу жандыгы. Абада сүзүп, суу берметтерин жаратат.',
        primaryColor: 0x0096c7,
        secondaryColor: 0x48cae4,
        eyeColor: 0xffe600,
        hasWings: true,
        earType: 'fins'
    }
};

const SHOP_ITEMS = [
    // Foods
    { id: 'food_berry', name: 'Неон Жемиш', cat: 'food', price: 25, icon: '🍇', desc: '+25 Ачкалык, +10 Бакыт', effect: { hunger: 25, happiness: 10 } },
    { id: 'food_crystal', name: 'Кристалл Торт', cat: 'food', price: 60, icon: '🍰', desc: '+50 Ачкалык, +25 Энергия', effect: { hunger: 50, energy: 25 } },
    { id: 'food_elixir', name: 'Сыйкыр Эликсир', cat: 'food', price: 100, icon: '🧪', desc: 'Бардык абалды +35 толуктайт', effect: { hunger: 35, energy: 35, happiness: 35, health: 35 } },
    // Toys
    { id: 'toy_ball', name: 'Энергия Топ', cat: 'toy', price: 45, icon: '🔮', desc: '+30 Бакыт, +15 XP', effect: { happiness: 30, xp: 15 } },
    { id: 'toy_drone', name: 'Мини Дрон', cat: 'toy', price: 90, icon: '🛸', desc: '+45 Бакыт, +30 XP', effect: { happiness: 45, xp: 30 } },
    // Wearables (Hats, Wings, Glasses, Accessories)
    { id: 'hat_crown', name: 'Кибер Таажы', cat: 'hat', price: 150, icon: '👑', desc: 'Жаныбарга алтын таажы кийгизет', slot: 'hat', color: 0xffd700 },
    { id: 'hat_wizard', name: 'Сыйкыр Калпак', cat: 'hat', price: 120, icon: '🎩', desc: 'Кызгылт көк сыйкырдуу калпак', slot: 'hat', color: 0x9b30ff },
    { id: 'wings_neon', name: 'Неон Канаттар', cat: 'wings', price: 200, icon: '🦋', desc: 'Жаркыраган кибер канаттар', slot: 'wings', color: 0x00f3ff },
    { id: 'glasses_cyber', name: 'Визор Көз айнек', cat: 'glasses', price: 110, icon: '🕶️', desc: 'Футуристтик неон көз айнек', slot: 'glasses', color: 0xff2a85 },
    { id: 'acc_collar', name: 'Кристалл Шуру', cat: 'accessory', price: 85, icon: '📿', desc: 'Мойнуна жаркыраган шуру тагат', slot: 'accessory', color: 0x00ffcc },
    // Room Decor
    { id: 'decor_crystal', name: 'Гигант Кристалл', cat: 'decor', price: 140, icon: '💎', desc: 'Бөлмөгө сыйкырдуу кристалл кошот', decorId: 'crystal' },
    { id: 'decor_tree', name: 'Сакура Дарагы', cat: 'decor', price: 180, icon: '🌸', desc: 'Бөлмөгө жаркыраган дарак кошот', decorId: 'tree' }
];

/**
 * ============================================================================
 * 3. GAME STATE & PERSISTENCE (LocalStorage)
 * ============================================================================
 */
const DEFAULT_STATE = {
    hasSelectedPet: false,
    petId: 'luna',
    coins: 250,
    level: 1,
    xp: 0,
    stats: {
        hunger: 80,
        energy: 85,
        happiness: 80,
        cleanliness: 90,
        health: 100
    },
    inventory: [
        { id: 'food_berry', count: 2 }
    ],
    equipped: {
        hat: null,
        wings: null,
        glasses: null,
        accessory: null
    },
    unlockedDecor: [],
    quests: {
        feed: { current: 0, target: 3, reward: 60, claimed: false, title: 'Жаныбарды 3 жолу тамактандыруу' },
        play: { current: 0, target: 2, reward: 50, claimed: false, title: '2 жолу ойнотуу' },
        bath: { current: 0, target: 1, reward: 40, claimed: false, title: '1 жолу жуунтуу' },
        minigame: { current: 0, target: 1, reward: 80, claimed: false, title: 'Мини-оюнду бүтүрүү' },
        sleep: { current: 0, target: 1, reward: 40, claimed: false, title: 'Жаныбарды уктатуу' }
    },
    dailyBonusClaimed: false
};

let State = JSON.parse(JSON.stringify(DEFAULT_STATE));

const Game = {
    load() {
        try {
            const saved = localStorage.getItem('petverse_save_v1');
            if (saved) {
                const parsed = JSON.parse(saved);
                State = { ...DEFAULT_STATE, ...parsed };
                State.stats = { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) };
                State.equipped = { ...DEFAULT_STATE.equipped, ...(parsed.equipped || {}) };
                State.quests = { ...DEFAULT_STATE.quests, ...(parsed.quests || {}) };
            }
        } catch (e) {
            console.error("Save load error:", e);
        }
    },

    save() {
        try {
            localStorage.setItem('petverse_save_v1', JSON.stringify(State));
        } catch (e) {
            console.error("Save write error:", e);
        }
    },

    startFromWelcome() {
        SoundEngine.init();
        SoundEngine.playClick();
        document.getElementById('screen-welcome').classList.add('hidden');
        if (State.hasSelectedPet) {
            this.enterMainWorld();
        } else {
            this.switchToPetSelect();
        }
    },

    switchToPetSelect() {
        UI.closeAllModals();
        document.getElementById('hud-top').classList.add('hidden');
        document.getElementById('hud-bottom').classList.add('hidden');
        document.getElementById('screen-select').classList.remove('hidden');
        World3D.setMode('select');
        UI.renderPetSelectTabs();
        this.previewPet(State.petId);
    },

    previewPet(petId) {
        SoundEngine.playClick();
        State.petId = petId;
        const pet = PET_SPECIES[petId];
        document.getElementById('sel-pet-name').textContent = pet.name.toUpperCase();
        document.getElementById('sel-pet-element').textContent = pet.title.toUpperCase();
        document.getElementById('sel-pet-desc').textContent = pet.desc;
        
        document.querySelectorAll('.pet-tab-btn').forEach(btn => {
            if (btn.dataset.id === petId) {
                btn.classList.add('border-cyan-400', 'bg-purple-600/50', 'scale-105');
            } else {
                btn.classList.remove('border-cyan-400', 'bg-purple-600/50', 'scale-105');
            }
        });

        World3D.buildPetModel(petId, State.level, State.equipped);
    },

    confirmPetSelection() {
        SoundEngine.playAction('levelup');
        State.hasSelectedPet = true;
        this.save();
        document.getElementById('screen-select').classList.add('hidden');
        this.enterMainWorld();
        UI.toast(`✨ ${PET_SPECIES[State.petId].name} сиздин жаңы досуңуз!`);
    },

    enterMainWorld() {
        document.getElementById('hud-top').classList.remove('hidden');
        document.getElementById('hud-bottom').classList.remove('hidden');
        World3D.setMode('room');
        World3D.buildPetModel(State.petId, State.level, State.equipped);
        World3D.updateRoomDecor(State.unlockedDecor);
        UI.updateHUD();
    },

    addXP(amount) {
        State.xp += amount;
        const xpNeeded = State.level * 100;
        if (State.xp >= xpNeeded) {
            State.xp -= xpNeeded;
            State.level++;
            const rewardCoins = State.level * 50;
            State.coins += rewardCoins;
            SoundEngine.playAction('levelup');
            UI.toast(`🎉 ДЕҢГЭЭЛ ЖОГОРУЛАДЫ! LVL ${State.level} (+${rewardCoins} Coin)`);
            World3D.buildPetModel(State.petId, State.level, State.equipped);
            World3D.triggerEffect('levelup');
        }
        this.save();
        UI.updateHUD();
    },

    addCoins(amount) {
        State.coins += amount;
        SoundEngine.playAction('coin');
        this.save();
        UI.updateHUD();
    },

    progressQuest(type) {
        if (State.quests[type] && !State.quests[type].claimed) {
            State.quests[type].current = Math.min(State.quests[type].target, State.quests[type].current + 1);
            if (State.quests[type].current >= State.quests[type].target) {
                document.getElementById('quest-badge').classList.remove('hidden');
            }
            this.save();
        }
    },

    claimQuest(type) {
        const q = State.quests[type];
        if (q && q.current >= q.target && !q.claimed) {
            q.claimed = true;
            this.addCoins(q.reward);
            this.addXP(30);
            UI.toast(`🏆 Тапшырма аткарылды! +${q.reward} Coin`);
            UI.renderQuests();
        }
    },

    claimDailyBonus() {
        if (State.dailyBonusClaimed) {
            UI.toast("⏳ Бүгүнкү сыйлык алынган!");
            return;
        }
        State.dailyBonusClaimed = true;
        this.addCoins(100);
        this.addXP(40);
        UI.toast("🎁 Күнүмдүк сыйлык: +100 Coin & +40 XP!");
        UI.renderQuests();
    },

    resetProgress() {
        localStorage.removeItem('petverse_save_v1');
        location.reload();
    }
};

/**
 * ============================================================================
 * 4. PET CARE ACTIONS & ANIMATION TRIGGERS
 * ============================================================================
 */
const PetActions = {
    clamp(val) {
        return Math.max(0, Math.min(100, Math.round(val)));
    },

    feed() {
        if (State.stats.hunger >= 100) {
            UI.toast("😋 Жаныбарыңыз ток!");
            return;
        }
        State.stats.hunger = this.clamp(State.stats.hunger + 20);
        State.stats.energy = this.clamp(State.stats.energy + 5);
        State.stats.health = this.clamp(State.stats.health + 5);
        SoundEngine.playAction('feed');
        World3D.setPetAnimation('eat');
        World3D.triggerEffect('hearts');
        Game.progressQuest('feed');
        Game.addXP(15);
        Game.addCoins(5);
        UI.toast("🍖 Тамак берилди! +15 XP");
    },

    play() {
        if (State.stats.energy < 15) {
            UI.toast("😴 Энергия аз! Адегенде уктатыңыз.");
            return;
        }
        State.stats.happiness = this.clamp(State.stats.happiness + 25);
        State.stats.energy = this.clamp(State.stats.energy - 12);
        State.stats.hunger = this.clamp(State.stats.hunger - 8);
        SoundEngine.playAction('play');
        World3D.setPetAnimation('jump');
        World3D.triggerEffect('stars');
        Game.progressQuest('play');
        Game.addXP(20);
        Game.addCoins(10);
        UI.toast("🎾 Көңүлдүү оюн! +20 XP, +10 Coin");
    },

    sleep() {
        State.stats.energy = this.clamp(State.stats.energy + 35);
        State.stats.health = this.clamp(State.stats.health + 10);
        SoundEngine.playAction('pet');
        World3D.setPetAnimation('sleep');
        World3D.triggerEffect('zzz');
        Game.progressQuest('sleep');
        Game.addXP(15);
        UI.toast("💤 Жаныбар эс алып, энергия топтоду!");
    },

    bath() {
        State.stats.cleanliness = this.clamp(State.stats.cleanliness + 35);
        State.stats.happiness = this.clamp(State.stats.happiness + 10);
        SoundEngine.playAction('feed');
        World3D.setPetAnimation('spin');
        World3D.triggerEffect('bubbles');
        Game.progressQuest('bath');
        Game.addXP(15);
        Game.addCoins(5);
        UI.toast("🛁 Таза жана жаркырап калды! +15 XP");
    },

    clean() {
        State.stats.cleanliness = this.clamp(State.stats.cleanliness + 20);
        State.stats.health = this.clamp(State.stats.health + 8);
        SoundEngine.playClick();
        World3D.triggerEffect('sparkles');
        Game.addXP(10);
        Game.addCoins(8);
        UI.toast("✨ Бөлмө тазаланды! +8 Coin");
    },

    pet() {
        State.stats.happiness = this.clamp(State.stats.happiness + 18);
        SoundEngine.playAction('pet');
        World3D.setPetAnimation('happy');
        World3D.triggerEffect('hearts');
        Game.addXP(12);
        UI.toast("💖 Эркелетүү жакты! +12 XP");
    },

    dance() {
        if (State.stats.energy < 10) {
            UI.toast("😴 Бийлөө үчүн энергия керек!");
            return;
        }
        State.stats.happiness = this.clamp(State.stats.happiness + 20);
        State.stats.energy = this.clamp(State.stats.energy - 8);
        SoundEngine.playAction('play');
        World3D.setPetAnimation('dance');
        World3D.triggerEffect('stars');
        Game.addXP(18);
        UI.toast("💃 Сыйкырдуу бий! +18 XP");
    }
};

/**
 * ============================================================================
 * 5. SHOP & INVENTORY LOGIC
 * ============================================================================
 */
const Shop = {
    currentFilter: 'all',

    filter(cat) {
        this.currentFilter = cat;
        SoundEngine.playClick();
        this.render();
    },

    render() {
        document.getElementById('shop-coins').textContent = State.coins;
        const grid = document.getElementById('shop-grid');
        grid.innerHTML = '';

        const items = this.currentFilter === 'all'
            ? SHOP_ITEMS
            : SHOP_ITEMS.filter(i => i.cat === this.currentFilter);

        items.forEach(item => {
            const isDecorOwned = item.cat === 'decor' && State.unlockedDecor.includes(item.decorId);
            const isGearOwned = item.slot && State.inventory.some(inv => inv.id === item.id);
            const owned = isDecorOwned || isGearOwned;

            const card = document.createElement('div');
            card.className = 'glass-card p-3 rounded-2xl flex flex-col justify-between text-center';
            card.innerHTML = `
                <div>
                    <div class="text-3xl mb-1">${item.icon}</div>
                    <div class="font-cyber font-bold text-sm text-white">${item.name}</div>
                    <p class="text-[11px] text-gray-300 mt-1">${item.desc}</p>
                </div>
                <button onclick="Shop.buy('${item.id}')" ${owned ? 'disabled' : ''} 
                    class="mt-3 py-1.5 px-3 rounded-xl font-cyber text-xs font-bold w-full cursor-pointer ${owned ? 'bg-gray-700 text-gray-400' : 'btn-cyber text-white'}">
                    ${owned ? 'САТЫП АЛЫНГАН' : `<i class="fa-solid fa-coins text-yellow-300 mr-1"></i> ${item.price}`}
                </button>
            `;
            grid.appendChild(card);
        });
    },

    buy(itemId) {
        const item = SHOP_ITEMS.find(i => i.id === itemId);
        if (!item) return;
        if (State.coins < item.price) {
            UI.toast("❌ Тыйын жетишсиз!");
            return;
        }

        State.coins -= item.price;
        SoundEngine.playAction('coin');

        if (item.cat === 'decor') {
            State.unlockedDecor.push(item.decorId);
            World3D.updateRoomDecor(State.unlockedDecor);
            UI.toast(`🏠 ${item.name} бөлмөгө кошулду!`);
        } else {
            const existing = State.inventory.find(i => i.id === itemId);
            if (existing && !item.slot) {
                existing.count++;
            } else if (!existing) {
                State.inventory.push({ id: itemId, count: 1 });
            }
            UI.toast(`🛍️ ${item.name} баштыкка салынды!`);
        }

        Game.save();
        UI.updateHUD();
        this.render();
    }
};

const Inventory = {
    render() {
        const grid = document.getElementById('inventory-grid');
        grid.innerHTML = '';

        if (State.inventory.length === 0) {
            grid.innerHTML = `<div class="col-span-full text-center text-gray-400 py-8">Баштык бош. Дүкөндөн буюм сатып алыңыз!</div>`;
            return;
        }

        State.inventory.forEach(invItem => {
            const item = SHOP_ITEMS.find(i => i.id === invItem.id);
            if (!item) return;

            const isEquipped = item.slot && State.equipped[item.slot] === item.id;

            const card = document.createElement('div');
            card.className = 'glass-card p-3.5 rounded-2xl flex flex-col justify-between text-center';
            card.innerHTML = `
                <div>
                    <div class="text-3xl mb-1">${item.icon}</div>
                    <div class="font-cyber font-bold text-sm text-white">${item.name} ${!item.slot ? `(${invItem.count})` : ''}</div>
                    <p class="text-[11px] text-gray-300 mt-1">${item.desc}</p>
                </div>
                <button onclick="Inventory.use('${item.id}')" class="mt-3 py-1.5 px-3 rounded-xl font-cyber text-xs font-bold w-full cursor-pointer ${isEquipped ? 'bg-emerald-600 text-white' : 'btn-cyber text-white'}">
                    ${item.slot ? (isEquipped ? 'ЧЕЧҮҮ' : 'КИЙГИЗҮҮ') : 'КОЛДОНУУ'}
                </button>
            `;
            grid.appendChild(card);
        });
    },

    use(itemId) {
        const item = SHOP_ITEMS.find(i => i.id === itemId);
        if (!item) return;

        if (item.slot) {
            if (State.equipped[item.slot] === item.id) {
                State.equipped[item.slot] = null;
                UI.toast(`Буюм чечилди`);
            } else {
                State.equipped[item.slot] = item.id;
                UI.toast(`✨ ${item.name} кийгизилди!`);
                SoundEngine.playAction('pet');
            }
            World3D.buildPetModel(State.petId, State.level, State.equipped);
        } else {
            if (item.effect) {
                if (item.effect.hunger) State.stats.hunger = PetActions.clamp(State.stats.hunger + item.effect.hunger);
                if (item.effect.energy) State.stats.energy = PetActions.clamp(State.stats.energy + item.effect.energy);
                if (item.effect.happiness) State.stats.happiness = PetActions.clamp(State.stats.happiness + item.effect.happiness);
                if (item.effect.health) State.stats.health = PetActions.clamp(State.stats.health + item.effect.health);
                if (item.effect.xp) Game.addXP(item.effect.xp);
            }
            const idx = State.inventory.findIndex(i => i.id === itemId);
            if (idx > -1) {
                State.inventory[idx].count--;
                if (State.inventory[idx].count <= 0) State.inventory.splice(idx, 1);
            }
            World3D.setPetAnimation('happy');
            World3D.triggerEffect('hearts');
            SoundEngine.playAction('feed');
            UI.toast(`✨ ${item.name} колдонулду!`);
        }

        Game.save();
        UI.updateHUD();
        this.render();
    }
};

/**
 * ============================================================================
 * 6. MINI GAMES ENGINE (Coin Catcher, Memory Game, Quick Reaction)
 * ============================================================================
 */
const MiniGames = {
    activeGame: null,
    score: 0,
    timeLeft: 20,
    timerInterval: null,
    loopInterval: null,

    start(type) {
        SoundEngine.playClick();
        this.exitGame();
        this.activeGame = type;
        this.score = 0;
        this.timeLeft = 20;

        document.getElementById('mg-menu').classList.add('hidden');
        document.getElementById('mg-arena').classList.remove('hidden');
        document.getElementById('mg-arena').classList.add('flex');
        document.getElementById('mg-score').textContent = '0';
        document.getElementById('mg-timer').textContent = '20';

        const board = document.getElementById('mg-board');
        board.innerHTML = '';

        if (type === 'catcher') this.initCatcher(board);
        else if (type === 'memory') this.initMemory(board);
        else if (type === 'reaction') this.initReaction(board);

        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            document.getElementById('mg-timer').textContent = this.timeLeft;
            if (this.timeLeft <= 0) {
                this.finishGame();
            }
        }, 1000);
    },

    exitGame() {
        clearInterval(this.timerInterval);
        clearInterval(this.loopInterval);
        this.activeGame = null;
        document.getElementById('mg-menu').classList.remove('hidden');
        document.getElementById('mg-arena').classList.add('hidden');
        document.getElementById('mg-arena').classList.remove('flex');
    },

    finishGame() {
        clearInterval(this.timerInterval);
        clearInterval(this.loopInterval);
        const earnedCoins = Math.max(15, Math.floor(this.score * 1.5));
        const earnedXP = Math.max(20, this.score);
        Game.addCoins(earnedCoins);
        Game.addXP(earnedXP);
        Game.progressQuest('minigame');

        const board = document.getElementById('mg-board');
        board.innerHTML = `
            <div class="text-center p-6">
                <div class="text-5xl mb-2">🏆</div>
                <h3 class="font-cyber text-2xl font-bold text-cyan-300">ОЮН БҮТТҮ!</h3>
                <p class="text-lg text-white mt-2">Упай: <span class="text-pink-400 font-bold">${this.score}</span></p>
                <p class="text-base text-yellow-300 font-cyber mt-1">+${earnedCoins} Coin & +${earnedXP} XP</p>
                <button onclick="MiniGames.exitGame()" class="btn-cyber mt-4 px-6 py-2 rounded-xl font-cyber text-xs font-bold cursor-pointer">МЕНЮГА КАЙТУУ</button>
            </div>
        `;
    },

    initCatcher(board) {
        const player = document.createElement('div');
        player.className = 'absolute bottom-3 w-14 h-14 rounded-2xl bg-gradient-to-t from-purple-600 to-cyan-400 flex items-center justify-center text-3xl shadow-lg border border-white';
        player.textContent = PET_SPECIES[State.petId].emoji;
        player.style.left = 'calc(50% - 28px)';
        board.appendChild(player);

        const movePlayer = (clientX) => {
            const rect = board.getBoundingClientRect();
            let x = clientX - rect.left - 28;
            x = Math.max(0, Math.min(rect.width - 56, x));
            player.style.left = x + 'px';
        };

        board.onmousemove = (e) => movePlayer(e.clientX);
        board.ontouchmove = (e) => {
            if (e.touches[0]) movePlayer(e.touches[0].clientX);
        };

        this.loopInterval = setInterval(() => {
            if (this.activeGame !== 'catcher') return;
            const coin = document.createElement('div');
            coin.className = 'absolute text-2xl transition-none';
            coin.textContent = Math.random() > 0.2 ? '🪙' : '💎';
            const isGem = coin.textContent === '💎';
            coin.style.left = Math.random() * (board.clientWidth - 30) + 'px';
            coin.style.top = '-30px';
            board.appendChild(coin);

            let top = -30;
            const fall = setInterval(() => {
                if (this.activeGame !== 'catcher') {
                    clearInterval(fall);
                    return;
                }
                top += 5;
                coin.style.top = top + 'px';

                const pRect = player.getBoundingClientRect();
                const cRect = coin.getBoundingClientRect();

                if (cRect.bottom >= pRect.top && cRect.top <= pRect.bottom &&
                    cRect.right >= pRect.left && cRect.left <= pRect.right) {
                    this.score += isGem ? 25 : 10;
                    document.getElementById('mg-score').textContent = this.score;
                    SoundEngine.playAction('coin');
                    coin.remove();
                    clearInterval(fall);
                } else if (top > board.clientHeight) {
                    coin.remove();
                    clearInterval(fall);
                }
            }, 25);
        }, 650);
    },

    initMemory(board) {
        this.timeLeft = 30;
        document.getElementById('mg-timer').textContent = '30';
        const symbols = ['🐉', '🐱', '🐰', '🐺', '🐬', '💎', '🐉', '🐱', '🐰', '🐺', '🐬', '💎'];
        symbols.sort(() => Math.random() - 0.5);

        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-4 gap-2.5 p-3 w-full max-w-sm';
        board.appendChild(grid);

        let flipped = [];
        let matched = 0;

        symbols.forEach(sym => {
            const card = document.createElement('button');
            card.className = 'h-14 sm:h-16 rounded-xl bg-purple-900/60 border border-cyan-400/40 text-2xl flex items-center justify-center cursor-pointer transition-transform';
            card.textContent = '❓';
            card.dataset.sym = sym;

            card.onclick = () => {
                if (flipped.length >= 2 || card.dataset.open === '1') return;
                SoundEngine.playClick();
                card.textContent = sym;
                card.dataset.open = '1';
                card.classList.add('bg-cyan-600/50');
                flipped.push(card);

                if (flipped.length === 2) {
                    if (flipped[0].dataset.sym === flipped[1].dataset.sym) {
                        this.score += 20;
                        document.getElementById('mg-score').textContent = this.score;
                        SoundEngine.playAction('coin');
                        flipped = [];
                        matched += 2;
                        if (matched === symbols.length) {
                            this.score += 30;
                            this.finishGame();
                        }
                    } else {
                        setTimeout(() => {
                            flipped.forEach(c => {
                                c.textContent = '❓';
                                c.dataset.open = '0';
                                c.classList.remove('bg-cyan-600/50');
                            });
                            flipped = [];
                        }, 550);
                    }
                }
            };
            grid.appendChild(card);
        });
    },

    initReaction(board) {
        const spawnTarget = () => {
            if (this.activeGame !== 'reaction') return;
            board.innerHTML = '';
            const btn = document.createElement('button');
            btn.className = 'w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-cyan-400 border-2 border-white shadow-[0_0_20px_#00f3ff] text-2xl flex items-center justify-center absolute cursor-pointer animate-pulse';
            btn.textContent = '⚡';
            const x = Math.random() * (board.clientWidth - 75) + 5;
            const y = Math.random() * (board.clientHeight - 75) + 5;
            btn.style.left = x + 'px';
            btn.style.top = y + 'px';

            btn.onclick = () => {
                this.score += 15;
                document.getElementById('mg-score').textContent = this.score;
                SoundEngine.playAction('coin');
                spawnTarget();
            };
            board.appendChild(btn);
        };
        spawnTarget();
    }
};

/**
 * ============================================================================
 * 7. UI CONTROLLER
 * ============================================================================
 */
const UI = {
    toast(msg) {
        const container = document.getElementById('toast-container');
        const el = document.createElement('div');
        el.className = 'toast-msg text-xs sm:text-sm text-cyan-200';
        el.textContent = msg;
        container.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.3s';
            setTimeout(() => el.remove(), 300);
        }, 2400);
    },

    toggleSound() {
        SoundEngine.enabled = !SoundEngine.enabled;
        if (SoundEngine.enabled) SoundEngine.init();
        const iconClass = SoundEngine.enabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
        document.getElementById('welcome-sound-icon').className = iconClass;
        document.getElementById('welcome-sound-text').textContent = SoundEngine.enabled ? 'Sound: ON' : 'Sound: OFF';
        document.getElementById('hud-sound-icon').className = iconClass;
        document.getElementById('settings-sound-btn').textContent = SoundEngine.enabled ? 'ON' : 'OFF';
    },

    renderPetSelectTabs() {
        const container = document.getElementById('pet-select-tabs');
        container.innerHTML = '';
        Object.values(PET_SPECIES).forEach(pet => {
            const btn = document.createElement('button');
            btn.dataset.id = pet.id;
            btn.onclick = () => Game.previewPet(pet.id);
            btn.className = 'pet-tab-btn glass-card p-2 sm:p-3 rounded-2xl flex flex-col items-center justify-center border border-white/15 cursor-pointer';
            btn.innerHTML = `
                <span class="text-2xl sm:text-3xl">${pet.emoji}</span>
                <span class="font-cyber text-[10px] sm:text-xs font-bold mt-1 text-white">${pet.name}</span>
            `;
            container.appendChild(btn);
        });
    },

    updateHUD() {
        const pet = PET_SPECIES[State.petId];
        document.getElementById('hud-pet-avatar').textContent = pet.emoji;
        document.getElementById('hud-pet-name').textContent = pet.name.toUpperCase();
        
        const evoStage = State.level >= 10 ? 4 : State.level >= 6 ? 3 : State.level >= 3 ? 2 : 1;
        document.getElementById('hud-evo-badge').textContent = `STAGE ${evoStage}`;

        document.getElementById('hud-level').textContent = State.level;
        const xpMax = State.level * 100;
        document.getElementById('hud-xp').textContent = State.xp;
        document.getElementById('hud-xp-max').textContent = xpMax;
        document.getElementById('hud-xp-bar').style.width = `${(State.xp / xpMax) * 100}%`;

        document.getElementById('hud-coins').textContent = State.coins;

        const s = State.stats;
        document.getElementById('stat-hunger-val').textContent = s.hunger;
        document.getElementById('stat-hunger-bar').style.width = `${s.hunger}%`;

        document.getElementById('stat-energy-val').textContent = s.energy;
        document.getElementById('stat-energy-bar').style.width = `${s.energy}%`;

        document.getElementById('stat-happiness-val').textContent = s.happiness;
        document.getElementById('stat-happiness-bar').style.width = `${s.happiness}%`;

        document.getElementById('stat-clean-val').textContent = s.cleanliness;
        document.getElementById('stat-clean-bar').style.width = `${s.cleanliness}%`;

        document.getElementById('stat-health-val').textContent = s.health;
        document.getElementById('stat-health-bar').style.width = `${s.health}%`;
    },

    openModal(name) {
        SoundEngine.playClick();
        this.closeAllModals(false);
        document.getElementById('modal-backdrop').classList.remove('hidden');
        const modal = document.getElementById(`modal-${name}`);
        if (modal) modal.classList.remove('hidden');

        if (name === 'mypet') this.renderMyPet();
        if (name === 'shop') Shop.render();
        if (name === 'inventory') Inventory.render();
        if (name === 'quests') this.renderQuests();
    },

    closeAllModals(playSound = false) {
        if (playSound) SoundEngine.playClick();
        document.getElementById('modal-backdrop').classList.add('hidden');
        ['mypet', 'shop', 'inventory', 'quests', 'minigames', 'settings'].forEach(id => {
            document.getElementById(`modal-${id}`).classList.add('hidden');
        });
    },

    renderMyPet() {
        const pet = PET_SPECIES[State.petId];
        const evoStage = State.level >= 10 ? 4 : State.level >= 6 ? 3 : State.level >= 3 ? 2 : 1;
        document.getElementById('mp-name').textContent = pet.name.toUpperCase();
        document.getElementById('mp-type').textContent = pet.title;
        document.getElementById('mp-level').textContent = State.level;
        document.getElementById('mp-stage').textContent = `${evoStage} / 4`;

        const eqNames = Object.values(State.equipped)
            .filter(Boolean)
            .map(id => SHOP_ITEMS.find(i => i.id === id)?.name)
            .join(', ');
        document.getElementById('mp-equipped').textContent = eqNames || 'Жок';

        [1, 2, 3, 4].forEach(st => {
            const el = document.getElementById(`evo-step-${st}`);
            if (st <= evoStage) {
                el.classList.remove('opacity-60', 'border-white/10');
                el.classList.add('border-cyan-400', 'bg-cyan-950/40');
            } else {
                el.classList.add('opacity-60', 'border-white/10');
                el.classList.remove('border-cyan-400', 'bg-cyan-950/40');
            }
        });
    },

    renderQuests() {
        const list = document.getElementById('quests-list');
        list.innerHTML = '';
        document.getElementById('quest-badge').classList.add('hidden');

        Object.entries(State.quests).forEach(([key, q]) => {
            const done = q.current >= q.target;
            const div = document.createElement('div');
            div.className = 'glass-card p-3.5 rounded-2xl flex items-center justify-between gap-3';
            div.innerHTML = `
                <div>
                    <div class="font-bold text-sm text-white">${q.title}</div>
                    <div class="text-xs text-cyan-300 mt-0.5">Прогресс: ${q.current} / ${q.target} • Сыйлык: +${q.reward} Coin</div>
                </div>
                <button onclick="Game.claimQuest('${key}')" ${(!done || q.claimed) ? 'disabled' : ''}
                    class="px-4 py-2 rounded-xl font-cyber text-xs font-bold cursor-pointer ${q.claimed ? 'bg-gray-700 text-gray-400' : done ? 'btn-cyber text-white' : 'bg-white/10 text-gray-400'}">
                    ${q.claimed ? 'АЛЫНДЫ' : done ? 'АЛУУ' : 'АТКАРУУДА'}
                </button>
            `;
            list.appendChild(div);
        });
    }
};

/**
 * ============================================================================
 * 8. THREE.JS 3D ENGINE (Room, Fantasy World, Dynamic Pet Models & Animations)
 * ============================================================================
 */
const World3D = {
    scene: null,
    camera: null,
    renderer: null,
    petGroup: null,
    petParts: {},
    roomGroup: null,
    decorGroup: null,
    particles: [],
    ambientStars: null,
    
    camAngleY: 0.3,
    camAngleX: 0.28,
    camDistance: 6.5,
    isDragging: false,
    prevMouse: { x: 0, y: 0 },

    animState: 'idle',
    animTimer: 0,
    blinkTimer: 0,
    clock: new THREE.Clock(),

    init() {
        const container = document.getElementById('canvas-container');
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x090518, 0.045);

        this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
        this.updateCameraPosition();

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);

        this.setupLights();
        this.buildFantasyRoom();
        this.buildPetModel(State.petId, State.level, State.equipped);
        this.setupControls(container);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    },

    setupLights() {
        const ambient = new THREE.AmbientLight(0x8866cc, 0.9);
        this.scene.add(ambient);

        const mainLight = new THREE.DirectionalLight(0xffffff, 1.1);
        mainLight.position.set(5, 9, 6);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 1024;
        mainLight.shadow.mapSize.height = 1024;
        this.scene.add(mainLight);

        const neonPurpleLight = new THREE.PointLight(0xb026ff, 1.8, 12);
        neonPurpleLight.position.set(-3.5, 3, -2);
        this.scene.add(neonPurpleLight);

        const neonBlueLight = new THREE.PointLight(0x00f3ff, 1.8, 12);
        neonBlueLight.position.set(3.5, 2.5, 2);
        this.scene.add(neonBlueLight);
    },

    buildFantasyRoom() {
        this.roomGroup = new THREE.Group();
        this.decorGroup = new THREE.Group();
        this.scene.add(this.roomGroup);
        this.scene.add(this.decorGroup);

        const floorGeo = new THREE.CylinderGeometry(4.8, 5.0, 0.4, 48);
        const floorMat = new THREE.MeshStandardMaterial({ color: 0x16112b, roughness: 0.6, metalness: 0.2 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.position.y = -0.2;
        floor.receiveShadow = true;
        this.roomGroup.add(floor);

        const rimGeo = new THREE.TorusGeometry(4.85, 0.06, 16, 64);
        const rimMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.02;
        this.roomGroup.add(rim);

        const rugGeo = new THREE.CylinderGeometry(2.3, 2.35, 0.06, 40);
        const rugMat = new THREE.MeshStandardMaterial({ color: 0x3b1d5e, roughness: 0.9 });
        const rug = new THREE.Mesh(rugGeo, rugMat);
        rug.position.y = 0.03;
        rug.receiveShadow = true;
        this.roomGroup.add(rug);

        const wallGeo = new THREE.CylinderGeometry(4.7, 4.7, 4.2, 48, 1, true, Math.PI * 0.65, Math.PI * 0.7);
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x1d163b, side: THREE.BackSide, roughness: 0.7 });
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.y = 2.0;
        this.roomGroup.add(wall);

        const winFrameGeo = new THREE.TorusGeometry(1.4, 0.08, 16, 48);
        const winFrameMat = new THREE.MeshBasicMaterial({ color: 0xb026ff });
        const winFrame = new THREE.Mesh(winFrameGeo, winFrameMat);
        winFrame.position.set(0, 2.1, -4.45);
        this.roomGroup.add(winFrame);

        const winGlassGeo = new THREE.CircleGeometry(1.36, 36);
        const winGlassMat = new THREE.MeshBasicMaterial({ color: 0x091d3e });
        const winGlass = new THREE.Mesh(winGlassGeo, winGlassMat);
        winGlass.position.set(0, 2.1, -4.46);
        this.roomGroup.add(winGlass);

        const moonGeo = new THREE.CircleGeometry(0.35, 24);
        const moonMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
        const moon = new THREE.Mesh(moonGeo, moonMat);
        moon.position.set(0.4, 2.4, -4.44);
        this.roomGroup.add(moon);

        const crystalPositions = [
            { x: -3.4, z: -2.2, scale: 1.0, color: 0xb026ff },
            { x: -3.7, z: -1.7, scale: 0.65, color: 0x00f3ff },
            { x: 3.4, z: -2.1, scale: 1.1, color: 0x00f3ff },
            { x: 3.6, z: -1.5, scale: 0.7, color: 0xff2a85 }
        ];
        crystalPositions.forEach(c => {
            const cGeo = new THREE.OctahedronGeometry(0.45 * c.scale, 0);
            const cMat = new THREE.MeshStandardMaterial({
                color: c.color,
                emissive: c.color,
                emissiveIntensity: 0.6,
                roughness: 0.2
            });
            const mesh = new THREE.Mesh(cGeo, cMat);
            mesh.scale.set(0.7, 2.0, 0.7);
            mesh.position.set(c.x, 0.45 * c.scale, c.z);
            mesh.castShadow = true;
            this.roomGroup.add(mesh);
        });

        [-2.6, 2.6].forEach((px, idx) => {
            const pot = new THREE.Mesh(
                new THREE.CylinderGeometry(0.35, 0.25, 0.45, 16),
                new THREE.MeshStandardMaterial({ color: 0x2b214d })
            );
            pot.position.set(px, 0.22, -3.2);
            this.roomGroup.add(pot);

            const leaf = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.45, 1),
                new THREE.MeshStandardMaterial({
                    color: idx === 0 ? 0x00f5d4 : 0xff4d6d,
                    emissive: idx === 0 ? 0x007f6e : 0x590d22,
                    emissiveIntensity: 0.4
                })
            );
            leaf.position.set(px, 0.65, -3.2);
            this.roomGroup.add(leaf);
        });

        const toyBall = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 20, 20),
            new THREE.MeshStandardMaterial({ color: 0xff2a85, emissive: 0xff2a85, emissiveIntensity: 0.4 })
        );
        toyBall.position.set(1.5, 0.22, 1.4);
        toyBall.castShadow = true;
        this.roomGroup.add(toyBall);

        const starGeo = new THREE.BufferGeometry();
        const starCount = 120;
        const posArr = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount * 3; i += 3) {
            posArr[i] = (Math.random() - 0.5) * 14;
            posArr[i + 1] = Math.random() * 6 + 0.5;
            posArr[i + 2] = (Math.random() - 0.5) * 14;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        const starMat = new THREE.PointsMaterial({ color: 0x00f3ff, size: 0.08, transparent: true, opacity: 0.75 });
        this.ambientStars = new THREE.Points(starGeo, starMat);
        this.scene.add(this.ambientStars);
    },

    updateRoomDecor(unlockedDecor) {
        while (this.decorGroup.children.length > 0) {
            this.decorGroup.remove(this.decorGroup.children[0]);
        }
        if (unlockedDecor.includes('crystal')) {
            const giantCrystal = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.6, 0),
                new THREE.MeshStandardMaterial({ color: 0x00f3ff, emissive: 0x00f3ff, emissiveIntensity: 0.7 })
            );
            giantCrystal.scale.set(0.8, 2.4, 0.8);
            giantCrystal.position.set(-2.5, 0.9, 1.5);
            this.decorGroup.add(giantCrystal);
        }
        if (unlockedDecor.includes('tree')) {
            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(0.12, 0.2, 1.4, 12),
                new THREE.MeshStandardMaterial({ color: 0x4a2c2a })
            );
            trunk.position.set(2.8, 0.7, 0.8);
            const crown = new THREE.Mesh(
                new THREE.SphereGeometry(0.85, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0xff70a6, emissive: 0xff0a54, emissiveIntensity: 0.35 })
            );
            crown.position.set(2.8, 1.6, 0.8);
            this.decorGroup.add(trunk, crown);
        }
    },

    buildPetModel(petId, level, equipped) {
        if (this.petGroup) {
            this.scene.remove(this.petGroup);
        }

        const spec = PET_SPECIES[petId] || PET_SPECIES.luna;
        const evoStage = level >= 10 ? 4 : level >= 6 ? 3 : level >= 3 ? 2 : 1;
        const scaleFactor = 1 + (evoStage - 1) * 0.14;

        this.petGroup = new THREE.Group();
        this.petParts = {};

        const bodyMat = new THREE.MeshStandardMaterial({
            color: spec.primaryColor,
            roughness: 0.35,
            metalness: 0.15
        });
        const secMat = new THREE.MeshStandardMaterial({
            color: spec.secondaryColor,
            emissive: spec.secondaryColor,
            emissiveIntensity: 0.25,
            roughness: 0.3
        });

        const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 28), bodyMat);
        body.scale.set(0.95, 1.05, 1.1);
        body.position.y = 0.85;
        body.castShadow = true;
        this.petGroup.add(body);
        this.petParts.body = body;

        const belly = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 24), secMat);
        belly.position.set(0, 0.82, 0.35);
        this.petGroup.add(belly);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 1.65, 0.22);
        this.petGroup.add(headGroup);
        this.petParts.head = headGroup;

        const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 28), bodyMat);
        headMesh.castShadow = true;
        headGroup.add(headMesh);

        const eyeMat = new THREE.MeshBasicMaterial({ color: spec.eyeColor });
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });

        [-0.22, 0.22].forEach((ex, idx) => {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), eyeMat);
            eye.position.set(ex, 0.08, 0.5);
            const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), pupilMat);
            pupil.position.set(0, 0, 0.08);
            eye.add(pupil);
            headGroup.add(eye);
            if (idx === 0) this.petParts.leftEye = eye;
            else this.petParts.rightEye = eye;
        });

        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), secMat);
        nose.position.set(0, -0.05, 0.56);
        headGroup.add(nose);

        if (spec.earType === 'bunny') {
            [-0.22, 0.22].forEach(ex => {
                const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.85, 16), secMat);
                ear.position.set(ex, 0.72, -0.05);
                headGroup.add(ear);
            });
        } else if (spec.earType === 'cat' || spec.earType === 'wolf') {
            [-0.32, 0.32].forEach((ex, i) => {
                const ear = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 16), secMat);
                ear.position.set(ex, 0.55, 0);
                ear.rotation.z = i === 0 ? 0.25 : -0.25;
                headGroup.add(ear);
            });
        } else if (spec.earType === 'horns') {
            [-0.26, 0.26].forEach((ex, i) => {
                const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.5, 12), secMat);
                horn.position.set(ex, 0.56, -0.08);
                horn.rotation.z = i === 0 ? 0.3 : -0.3;
                headGroup.add(horn);
            });
        } else if (spec.earType === 'fins') {
            const fin = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.55, 12), secMat);
            fin.position.set(0, 0.58, -0.1);
            fin.rotation.x = -0.4;
            headGroup.add(fin);
        }

        [
            [-0.35, 0.22, 0.35],
            [0.35, 0.22, 0.35],
            [-0.38, 0.22, -0.35],
            [0.38, 0.22, -0.35]
        ].forEach(pos => {
            const paw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), secMat);
            paw.position.set(...pos);
            paw.castShadow = true;
            this.petGroup.add(paw);
        });

        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.75, 16), secMat);
        tail.position.set(0, 0.85, -0.75);
        tail.rotation.x = -1.1;
        this.petGroup.add(tail);
        this.petParts.tail = tail;

        if (spec.hasWings || equipped.wings || evoStage >= 3) {
            const wingColor = equipped.wings ? 0x00f3ff : spec.secondaryColor;
            const wingMat = new THREE.MeshStandardMaterial({
                color: wingColor,
                emissive: wingColor,
                emissiveIntensity: 0.45,
                side: THREE.DoubleSide
            });
            const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.05), wingMat);
            leftWing.position.set(-0.75, 1.15, -0.15);
            leftWing.rotation.y = 0.3;
            const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.45, 0.05), wingMat);
            rightWing.position.set(0.75, 1.15, -0.15);
            rightWing.rotation.y = -0.3;
            this.petGroup.add(leftWing, rightWing);
            this.petParts.leftWing = leftWing;
            this.petParts.rightWing = rightWing;
        }

        if (equipped.hat || evoStage >= 4) {
            const hatColor = equipped.hat === 'hat_wizard' ? 0x9b30ff : 0xffd700;
            const hat = new THREE.Mesh(
                new THREE.CylinderGeometry(0.28, 0.22, 0.25, 16),
                new THREE.MeshStandardMaterial({ color: hatColor, emissive: hatColor, emissiveIntensity: 0.4 })
            );
            hat.position.set(0, 0.62, 0);
            headGroup.add(hat);
        }

        if (equipped.glasses) {
            const visor = new THREE.Mesh(
                new THREE.BoxGeometry(0.78, 0.18, 0.2),
                new THREE.MeshBasicMaterial({ color: 0xff2a85 })
            );
            visor.position.set(0, 0.08, 0.54);
            headGroup.add(visor);
        }

        if (equipped.accessory || evoStage >= 2) {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.48, 0.05, 12, 32),
                new THREE.MeshBasicMaterial({ color: 0x00ffcc })
            );
            ring.rotation.x = Math.PI / 2;
            ring.position.set(0, 1.28, 0.1);
            this.petGroup.add(ring);
        }

        this.petGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);
        this.scene.add(this.petGroup);
    },

    setMode(mode) {
        if (mode === 'select') {
            this.camDistance = 5.2;
            this.camAngleX = 0.22;
        } else {
            this.camDistance = 6.6;
            this.camAngleX = 0.28;
        }
        this.updateCameraPosition();
    },

    setPetAnimation(anim) {
        this.animState = anim;
        this.animTimer = 2.2;
    },

    resetCamera() {
        this.camAngleY = 0.3;
        this.camAngleX = 0.28;
        this.camDistance = 6.6;
        this.updateCameraPosition();
    },

    updateCameraPosition() {
        if (!this.camera) return;
        const x = this.camDistance * Math.sin(this.camAngleY) * Math.cos(this.camAngleX);
        const y = this.camDistance * Math.sin(this.camAngleX) + 1.1;
        const z = this.camDistance * Math.cos(this.camAngleY) * Math.cos(this.camAngleX);
        this.camera.position.set(x, y, z);
        this.camera.lookAt(0, 1.1, 0);
    },

    setupControls(dom) {
        const onDown = (x, y) => {
            this.isDragging = true;
            this.prevMouse = { x, y };
        };
        const onMove = (x, y) => {
            if (!this.isDragging) return;
            const dx = x - this.prevMouse.x;
            const dy = y - this.prevMouse.y;
            this.camAngleY -= dx * 0.008;
            this.camAngleX = Math.max(0.05, Math.min(0.95, this.camAngleX + dy * 0.006));
            this.prevMouse = { x, y };
            this.updateCameraPosition();
        };
        const onUp = () => { this.isDragging = false; };

        dom.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onUp);

        dom.addEventListener('touchstart', e => {
            if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        window.addEventListener('touchmove', e => {
            if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        window.addEventListener('touchend', onUp);

        dom.addEventListener('click', (e) => {
            if (Math.abs(e.clientX - this.prevMouse.x) < 4 && State.hasSelectedPet) {
                PetActions.pet();
            }
        });
    },

    triggerEffect(type) {
        const colorMap = {
            hearts: 0xff2a85,
            stars: 0xffe600,
            bubbles: 0x00f3ff,
            sparkles: 0xb026ff,
            zzz: 0x818cf8,
            levelup: 0x00ffcc
        };
        const col = colorMap[type] || 0x00f3ff;
        for (let i = 0; i < 16; i++) {
            const p = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.11, 0),
                new THREE.MeshBasicMaterial({ color: col })
            );
            p.position.set(
                (Math.random() - 0.5) * 1.4,
                1.0 + Math.random() * 1.0,
                (Math.random() - 0.5) * 1.4
            );
            p.userData = {
                vy: 0.02 + Math.random() * 0.03,
                vx: (Math.random() - 0.5) * 0.02,
                vz: (Math.random() - 0.5) * 0.02,
                life: 1.0
            };
            this.scene.add(p);
            this.particles.push(p);
        }
    },

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = this.clock.getDelta();
        const elapsed = this.clock.getElapsedTime();

        if (this.ambientStars) {
            this.ambientStars.rotation.y = elapsed * 0.04;
        }

        if (this.petGroup) {
            const breath = Math.sin(elapsed * 2.8) * 0.04;
            if (this.petParts.body) {
                this.petParts.body.scale.y = 1.05 + breath;
            }
            if (this.petParts.head) {
                this.petParts.head.position.y = 1.65 + breath * 0.5;
                this.petParts.head.rotation.z = Math.sin(elapsed * 1.5) * 0.06;
            }
            if (this.petParts.tail) {
                this.petParts.tail.rotation.y = Math.sin(elapsed * 5) * 0.35;
            }
            if (this.petParts.leftWing && this.petParts.rightWing) {
                const flap = Math.sin(elapsed * 6) * 0.25;
                this.petParts.leftWing.rotation.z = flap;
                this.petParts.rightWing.rotation.z = -flap;
            }

            this.blinkTimer += dt;
            if (this.blinkTimer > 3.5) {
                if (this.petParts.leftEye && this.petParts.rightEye) {
                    this.petParts.leftEye.scale.y = 0.1;
                    this.petParts.rightEye.scale.y = 0.1;
                }
                if (this.blinkTimer > 3.68) {
                    if (this.petParts.leftEye && this.petParts.rightEye) {
                        this.petParts.leftEye.scale.y = 1;
                        this.petParts.rightEye.scale.y = 1;
                    }
                    this.blinkTimer = 0;
                }
            }

            if (this.animTimer > 0) {
                this.animTimer -= dt;
                if (this.animState === 'jump' || this.animState === 'happy') {
                    this.petGroup.position.y = Math.abs(Math.sin(elapsed * 10)) * 0.65;
                } else if (this.animState === 'spin' || this.animState === 'dance') {
                    this.petGroup.rotation.y += dt * 7;
                    this.petGroup.position.y = Math.abs(Math.sin(elapsed * 8)) * 0.3;
                } else if (this.animState === 'eat') {
                    if (this.petParts.head) this.petParts.head.rotation.x = Math.sin(elapsed * 14) * 0.25;
                } else if (this.animState === 'sleep') {
                    this.petGroup.rotation.z = 0.25;
                }
            } else {
                this.animState = 'idle';
                this.petGroup.position.y *= 0.85;
                this.petGroup.rotation.z *= 0.85;
                if (this.petParts.head) this.petParts.head.rotation.x *= 0.85;
                if (!document.getElementById('screen-select').classList.contains('hidden')) {
                    this.petGroup.rotation.y += dt * 0.6;
                } else {
                    this.petGroup.rotation.y *= 0.9;
                }
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.position.y += p.userData.vy;
            p.position.x += p.userData.vx;
            p.position.z += p.userData.vz;
            p.rotation.y += 0.1;
            p.userData.life -= dt * 0.9;
            p.scale.setScalar(Math.max(0.01, p.userData.life));
            if (p.userData.life <= 0) {
                this.scene.remove(p);
                this.particles.splice(i, 1);
            }
        }

        this.renderer.render(this.scene, this.camera);
    }
};

/**
 * ============================================================================
 * 9. BOOTSTRAP & BACKGROUND NEEDS DECAY LOOP
 * ============================================================================
 */
window.onload = function () {
    Game.load();
    World3D.init();
    World3D.animate();

    setInterval(() => {
        if (!State.hasSelectedPet) return;
        State.stats.hunger = PetActions.clamp(State.stats.hunger - 1);
        State.stats.energy = PetActions.clamp(State.stats.energy - 1);
        State.stats.cleanliness = PetActions.clamp(State.stats.cleanliness - 1);
        if (State.stats.hunger < 25 || State.stats.cleanliness < 25) {
            State.stats.happiness = PetActions.clamp(State.stats.happiness - 1);
        }
        Game.save();
        UI.updateHUD();
    }, 18000);
};