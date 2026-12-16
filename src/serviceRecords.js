import {ACTIVE_RECORDS} from './config.js';

class ServiceRecords {
    constructor (
        requestID,
        serviceDate,
        recordCategory,
        serviceType,
        serviceResult,
        serviceNotes,
        { recordID = crypto.randomUUID(), version = 1, savedAt = new Date().toISOString(), history = []} = {}

    ){
        this.requestID = requestID;
        this.recordID = recordID;
        this.version = version;
        this.savedAt = savedAt;
        this.serviceDate = serviceDate;
        this.recordCategory = recordCategory;
        this.serviceType = serviceType;
        this.serviceResult = serviceResult;
        this.serviceNotes = serviceNotes;
        this.history = history;
    }

    static saveRecords(records) {
        localStorage.setItem(ACTIVE_RECORDS, JSON.stringify(records));
    }

    static loadRecords() {
        try {
            const raw = localStorage.getItem(ACTIVE_RECORDS);
            if (!raw) return {};

            const parsed = JSON.parse(raw);
            const rehydrated = {};

            for (const [id, data] of Object.entries(parsed)) {
            const recordID = data.recordID ?? id;
                rehydrated[recordID] = new ServiceRecords(
                data.requestID,
                data.serviceDate,
                data.recordCategory,
                data.serviceType,
                data.serviceResult,
                data.serviceNotes,
                { recordID, version: data.version, savedAt: data.savedAt, history: data.history }
            );
            }

            return rehydrated;
        } catch(err) {
                console.error('loadRecords failed:', err);
                return {};
            }
    }

    static createDeletionRecord (record) {
        return { recordID: record.recordID, 
            deletedAt: new Date().toISOString(), 
            history: record.history ?? [] }
    };
}

export {ServiceRecords};