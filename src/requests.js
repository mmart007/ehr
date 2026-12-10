import { ACTIVE_REQUESTS } from "./config.js";

class Request {
    constructor(
            patient, 
            date, 
            urgency, 
            serviceCategory, 
            description,
            { requestID = crypto.randomUUID(), status = 'pending', version = 1, savedAt = new Date().toISOString(), history = []} = {}
        ) 
        {
        this.requestID = requestID;
        this.version = version;
        this.savedAt = savedAt;
        this.patient = patient;
        this.dueDate = date;
        this.urgency = urgency;
        this.serviceCategory = serviceCategory;
        this.description = description;
        this.status = status;
        
        this.history = history;
        
    }

    static saveRequests(requests) {
        localStorage.setItem(ACTIVE_REQUESTS, JSON.stringify(requests));
    }

    static loadRequests() {
        try {
            const raw = localStorage.getItem(ACTIVE_REQUESTS);
            if (!raw) return {};

            const parsed = JSON.parse(raw);
            const rehydrated = {};

            for (const [id, data] of Object.entries(parsed)) {
            const requestID = data.requestID ?? id;
                rehydrated[requestID] = new Request(
                data.patient,
                data.dueDate,
                data.urgency,
                data.serviceCategory,
                data.description,
                { requestID, status: data.status, version: data.version, savedAt: data.savedAt, history: data.history }
            );
            }

            return rehydrated;
        } catch(err) {
                console.error('loadRequests failed:', err);
                return {};
            }
    }

    changeStatus(newStatus) {
        this.status = newStatus
    }

    static createDeletionRecord (request) {
        return { requestID: request.requestID, 
            deletedAt: new Date().toISOString(), 
            history: request.history ?? [] }
    };
}

export {Request};