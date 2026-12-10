const ACTIVE_REQUESTS = 'ehr_requests_v1';
const ARCHIVED_REQUESTS = 'deleted_ehr_requests_v1';
const REQUEST_FIELDS = [
    { name: 'patient', prop: 'patient', header: 'Patient'},
    { name: 'due-date', prop: 'dueDate', header: 'Due date' },
    { name: 'urgency', prop: 'urgency', header: 'Urgency' },
    { name: 'status', prop: 'status', header: 'Status' },
    { name: 'service-category', prop: 'serviceCategory', header: 'Category' },
    { name: 'description', prop: 'description', header: 'Description' },
];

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

}

class Patient {
    constructor(patientID, name, age, gender) {
        this.patientID = patientID;
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.requests = [];
    }
    addRequest(request) {
        this.requests.push(request);
    }
}

class DisplayRequests {
    constructor (){
    }

        createHeaderDiv() {
        const headerContainer = document.createElement('div');
        headerContainer.classList.add('request-header');

        const headers = [
            '',
            ...REQUEST_FIELDS.map((field) => field.header)
        ];

        for (const label of headers) {
            const p = document.createElement('p');
            p.textContent = label;
            headerContainer.appendChild(p);
        }
        return headerContainer;
    }

    createRequestDiv(request, defaultStatus = 'pending') {
        const requestContainer = document.createElement('div');
        requestContainer.classList.add('request-card');
        requestContainer.dataset.id = request.requestID;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.classList.add('request-checkbox');
 
        requestContainer.appendChild(checkbox);

        const fields = REQUEST_FIELDS.map((field) => [field.name, request[field.prop]]);
        

        fields.forEach(([name, value]) => {
            let cellControl;

            if (name === 'status') {
            cellControl = document.createElement('input');
            cellControl.type = 'text';
            cellControl.name = 'status';
            cellControl.value = value;
            } else {
                const form = document.querySelector('#new-request-form');
                const original = form.elements[name];
            if (!original) return;

            cellControl = original.cloneNode(true);
            cellControl.removeAttribute('id');
            cellControl.value = value;
            }

            cellControl.classList.add('cell-input');
            cellControl.readOnly = true;
            cellControl.disabled = true;
            requestContainer.appendChild(cellControl);
        });
        requestContainer.dataset.urgency = request.urgency.toLowerCase();
        return requestContainer;
    }
}

class ScreenController {
    constructor (){
        this.requestDisplay = new DisplayRequests();
        this.requests = Request.loadRequests();
        this.deletedRequests = this.loadArchive();

        this.schedule = document.querySelector('#schedule');
        this.inputModal = document.querySelector('#new-request-modal');
        this.requestForm = document.querySelector('#new-request-form');
        this.newRequestButton = document.querySelector('#make-request');
        this.patient= document.querySelector('#patient');
        this.dueDate = document.querySelector('#due-date');
        this.urgency = document.querySelector('#urgency');
        this.description = document.querySelector('#description');
        this.serviceCategory = document.querySelector('#service-category');
        this.confirmButton = document.querySelector('#confirm-btn');
        this.cancelButton = document.querySelector('#cancel-btn');
        this.hiddenActions = document.querySelectorAll('.action-select');
        this.deleteButton = document.querySelector('#delete-request');
        this.actionSelector = document.querySelector('#request-actions');
        this.saveEditsButton = document.querySelector('#save-edits');
        
        this.newRequestButton.addEventListener('click', () => {
            this.openModal();
        });

        this.confirmButton.addEventListener('click', (event) => {
            event.preventDefault();
            this.createRequest();
        });

        this.cancelButton.addEventListener('click', (event) => {
            event.preventDefault();
            this.closeModal();
        });
        
        this.schedule.addEventListener('change', (event) => {
            if (!event.target.matches('.request-checkbox')) return;
            this.syncBulkUI();
        });
        
        this.actionSelector.addEventListener('change', () =>{
                this.toggleEditStatus();
        });

        this.saveEditsButton.addEventListener('click', () => {
        
            this.runBulkActions(
                (card, req) => this.archiveLastVersion(card, req),
                (card, req) => this.saveEditedRequests(card, req)
            );
        });

        this.deleteButton.addEventListener('click', () => {
            this.runBulkActions(
                (card, req) => this.archiveLastVersion(card, req),
                (card, req) => this.deleteRequests(card, req)
            );
        });

        this.renderSavedRequests();        
    }
    
    renderSavedRequests() {
        Object.values(this.requests).forEach((request) => {
            this.displayRequest(this.requestDisplay.createRequestDiv(request));
        });
    }

    loadArchive() {
        try {
            const raw = localStorage.getItem(ARCHIVED_REQUESTS);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
            
        } catch (err) {
            console.error('loadArchive failed:', err);
            return [];
        }
    }

    openModal() {
        this.inputModal.style.display = 'block';
        this.patient.focus();
    }

    closeModal() {
        this.inputModal.style.display = 'none';
    }
    
    createRequest() {
        const patient = this.patient.value;
        const date = this.dueDate.value;
        const urgency = this.urgency.value;
        const serviceCategory = this.serviceCategory.value;
        const description = this.description.value; 
        
        const newRequest = new Request(patient, date, urgency, serviceCategory, description);
        
        this.requests[newRequest.requestID] = newRequest;
        Request.saveRequests(this.requests);
        
        this.displayRequest(this.requestDisplay.createRequestDiv(newRequest));
        this.requestForm.reset();
        this.closeModal();
    }
    
    displayRequest(request) {
        if (this.schedule.children.length===0) {
            this.schedule.appendChild(this.requestDisplay.createHeaderDiv());
        }
        this.schedule.appendChild(request);
    }

    syncBulkUI() {
        const anyChecked = Boolean(
        this.schedule.querySelector('.request-checkbox:checked')
        );

        this.hiddenActions.forEach((action) => {
        action.style.display = anyChecked ? 'inline-block' : 'none';
        });

        if (!anyChecked) {
        this.actionSelector.value = '';
        }

        this.toggleEditStatus();
    }

    toggleEditStatus() {
        const isEditing = this.actionSelector.value === 'edit';
        this.saveEditsButton.style.display = isEditing ? 'block' : 'none';

        const checkedReqs = new Set(this.getCheckedRequests());
        
        this.schedule.querySelectorAll('.request-card').forEach((card) => {
            const editable = isEditing && checkedReqs.has(card);
            const fields = card.querySelectorAll(
                'input:not(.request-checkbox), select, textarea'
        );

        fields.forEach((field) => {
            field.disabled = !editable;
            field.classList.toggle('is-editable', editable);
            if ('readOnly' in field) {
            field.readOnly = !editable;
            }
        });
        });
    }
    
    getCheckedRequests(){
        return Array.from(this.schedule.querySelectorAll('.request-checkbox:checked'))
        .map((box) => box.closest('.request-card'))
        .filter(Boolean);
    }

    runBulkActions(...callbacks) {
        const checkedCards = this.getCheckedRequests();
        if (checkedCards.length === 0) return;

        checkedCards.forEach((card) => {
            const req = this.requests[card.dataset.id];
            if (!req) return;

            callbacks.forEach((cb) => cb(card, req));
        });

        Request.saveRequests(this.requests);
        this.saveArchive();
        this.syncBulkUI();
    }

    archiveLastVersion (card, req) {
        if (!req) return;

        req.history ??= [];
        req.history.push({
            version: req.version,
            savedAt: req.savedAt,
            patient: req.patient,
            dueDate: req.dueDate,
            urgency: req.urgency,
            status: req.status,
            serviceCategory: req.serviceCategory,
            description: req.description,
        });
    }

    saveEditedRequests(card, req) {
        const fieldMap = {
        patient: 'patient',
        'due-date': 'dueDate',
        urgency: 'urgency',
        status: 'status',
        'service-category': 'serviceCategory',
        description: 'description',
        };
            Object.entries(fieldMap).forEach(([name, prop]) => {
                const control = card.querySelector(`[name="${name}"]`);
                if (control) req[prop] = control.value;
            });
 
            req.version += 1;
            req.savedAt = new Date().toISOString();
            card.dataset.urgency = req.urgency.toLowerCase();
            card.querySelector('.request-checkbox').checked = false;
    }

    deleteRequests (card, req) {
        this.deletedRequests.push({
            requestID: req.requestID,
            deletedAt: new Date().toISOString(),
            history: req.history ?? [],
        });
        delete this.requests[card.dataset.id]
        card.remove();
    }

    saveArchive() {
        localStorage.setItem(ARCHIVED_REQUESTS, JSON.stringify(this.deletedRequests));
    }
}

screenController = new ScreenController();