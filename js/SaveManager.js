const SAVE_KEY = 'woodland_heights_save';

const DEFAULT_SAVE = {
    currentLevel: 1,
    totalCoins: 0,
    completedLevels: [],
    lastPlayed: null
};

class SaveManager {
    constructor() {
        this.initSave();
    }

    initSave() {
        const existingSave = localStorage.getItem(SAVE_KEY);
        if (!existingSave) {
            this.saveData(DEFAULT_SAVE);
        }
    }

    saveData(data) {
        try {
            const saveData = {
                ...data,
                lastPlayed: new Date().toISOString()
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
            return true;
        } catch (e) {
            console.error('Failed to save game:', e);
            return false;
        }
    }

    loadData() {
        try {
            const saved = localStorage.getItem(SAVE_KEY);
            if (saved) {
                return JSON.parse(saved);
            }
            return { ...DEFAULT_SAVE };
        } catch (e) {
            console.error('Failed to load game:', e);
            return { ...DEFAULT_SAVE };
        }
    }

    saveProgress(level, coinsCollected) {
        const currentData = this.loadData();
        
        const newData = {
            ...currentData,
            currentLevel: level,
            totalCoins: (currentData.totalCoins || 0) + coinsCollected
        };

        if (!newData.completedLevels.includes(level - 1) && level > 1) {
            newData.completedLevels.push(level - 1);
        }

        return this.saveData(newData);
    }

    updateCurrentLevel(level) {
        const currentData = this.loadData();
        const newData = {
            ...currentData,
            currentLevel: level
        };
        return this.saveData(newData);
    }

    addCoins(coins) {
        const currentData = this.loadData();
        const newData = {
            ...currentData,
            totalCoins: (currentData.totalCoins || 0) + coins
        };
        return this.saveData(newData);
    }

    markLevelCompleted(levelNo) {
        const currentData = this.loadData();
        if (!currentData.completedLevels.includes(levelNo)) {
            const newData = {
                ...currentData,
                completedLevels: [...currentData.completedLevels, levelNo]
            };
            return this.saveData(newData);
        }
        return true;
    }

    getTotalCoins() {
        const data = this.loadData();
        return data.totalCoins || 0;
    }

    getCurrentLevel() {
        const data = this.loadData();
        return data.currentLevel || 1;
    }

    getCompletedLevels() {
        const data = this.loadData();
        return data.completedLevels || [];
    }

    hasSaveData() {
        return localStorage.getItem(SAVE_KEY) !== null;
    }

    clearSave() {
        localStorage.removeItem(SAVE_KEY);
        this.initSave();
    }
}

const saveManager = new SaveManager();
