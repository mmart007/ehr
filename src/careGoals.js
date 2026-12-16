import { ACTIVE_GOALS } from "./config.js";

class CareGoals {
    constructor(
            requestID,
            patient, 
            targetDate, 
            goal, 
            notes,
            { goalID = crypto.randomUUID(), status = 'in progress', version = 1, savedAt = new Date().toISOString(), history = []} = {}
        ) 
        {
        this.requestID = requestID;
        this.goalID = goalID;
        this.version = version;
        this.savedAt = savedAt;
        this.patient = patient;
        this.targetDate = targetDate;
        this.goal = goal;
        this.status = status;
        this.notes = notes;
        this.history = history;
        
    }

    static saveGoals(goals) {
        localStorage.setItem(ACTIVE_GOALS, JSON.stringify(goals));
    }

    static loadGoals() {
        try {
            const raw = localStorage.getItem(ACTIVE_GOALS);
            if (!raw) return {};

            const parsed = JSON.parse(raw);
            const rehydrated = {};

            for (const [id, data] of Object.entries(parsed)) {
            const goalID = data.goalID ?? id;
                rehydrated[goalID] = new CareGoals(
                data.requestID,
                data.patient,
                data.targetDate,
                data.goal,
                data.notes,
                { goalID, status: data.status, version: data.version, savedAt: data.savedAt, history: data.history }
            );
            }

            return rehydrated;
        } catch(err) {
                console.error('loadGoals failed:', err);
                return {};
            }
    }

    static createDeletionRecord (goal) {
        return { goalID: goal.goalID, 
            deletedAt: new Date().toISOString(), 
            history: goal.history ?? [] }
    };
}

export {CareGoals};