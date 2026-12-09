const STORAGE_KEY = 'ehr_requests_v1';

class Request {
    constructor(
            patient, 
            date, 
            urgency, 
            serviceCategory, 
            description,
            { requestID = crypto.randomUUID(), status = 'pending', version = 1, history = []} = {}
        ) 
        {
        this.requestID = requestID;
        this.version = version;
        this.patient = patient;
        this.dueDate = date;
        this.urgency = urgency;
        this.serviceCategory = serviceCategory;
        this.description = description;
        this.status = status;
        this.history = history;
        
    }

    static saveRequests(requests) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    }

    static loadRequests() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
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
                { requestID, status: data.status, version: data.version, history: data.history }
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
    constructor (/*patient , */layout){
        this.layout = layout;
    }

        createHeaderDiv() {
        const headerContainer = document.createElement('div');
        headerContainer.classList.add('request-header');

        const headers = [
            '',
            ...(this.layout === 'patient' ? ['Patient'] : []),
            'Date',
            'Urgency',
            'Status',
            'Category',
            'Description',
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

        const fields = [
            ...(this.layout === 'patient' ? [['patient', request.patient]] : []),
            ['due-date', request.dueDate],
            ['urgency', request.urgency],
            ['status', request.status],
            ['service-category', request.serviceCategory],
            ['description', request.description],
        ];
        

        fields.forEach(([name, value]) => {
            let cellControl;

            if (name === 'status') {
            // Create a text input now (easy to swap for a <select> later)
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

class screenController {
    constructor (){
        this.requestDisplay = new DisplayRequests('patient');
        this.requests = Request.loadRequests();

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
            this.saveEditedRequests();           
        });

        this.deleteButton.addEventListener('click', () => {
            const checkedBoxes = this.schedule.querySelectorAll('.request-checkbox:checked');
            const checkedRows = Array.from(checkedBoxes).map(box => box.closest('.request-card'));
            checkedRows.forEach(row => {
                delete this.requests[row.dataset.id];    
                row.remove(); 
            });
            Request.saveRequests(this.requests);
            this.syncBulkUI();
        });

        this.renderSavedRequests();        
    }
    
    renderSavedRequests() {
        Object.values(this.requests).forEach((request) => {
            this.displayRequest(this.requestDisplay.createRequestDiv(request));
        });
    }

    openModal() {
        this.inputModal.style.display = 'block';
        this.patient.focus();
    }

    closeModal() {
        this.inputModal.style.display = 'none';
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

        this.schedule.querySelectorAll('.request-checkbox').forEach((box) => {
        const card = box.closest('.request-card');
        if (!card) return;

        const editable = isEditing && box.checked;
        const fields = card.querySelectorAll(
            'input:not(.request-checkbox), select, textarea'
        );

        fields.forEach((field) => {
            field.disabled = !editable;
            if ('readOnly' in field) {
            field.readOnly = !editable;
            }
        });
        });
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

    saveEditedRequests() {
        const fieldMap = {
        patient: 'patient',
        'due-date': 'dueDate',
        urgency: 'urgency',
        status: 'status',
        'service-category': 'serviceCategory',
        description: 'description',
        };

        this.schedule
        .querySelectorAll('.request-checkbox:checked')
        .forEach((box) => {
            const card = box.closest('.request-card');
            if (!card) return;

            const req = this.requests[card.dataset.id];
            if (!req) return;

            req.history ??= [];
            req.history.push({
                version: req.version,
                savedAt: new Date().toISOString(),
                patient: req.patient,
                dueDate: req.dueDate,
                urgency: req.urgency,
                status: req.status,
                serviceCategory: req.serviceCategory,
                description: req.description,
            });

            Object.entries(fieldMap).forEach(([name, prop]) => {
            const control = card.querySelector(`[name="${name}"]`);
            if (control) req[prop] = control.value;
            });

            req.version += 1;
            card.dataset.urgency = req.urgency.toLowerCase();
            box.checked = false;
        });

        Request.saveRequests(this.requests);
        this.syncBulkUI();
    }

    deleteRequests () {

    }
}

screenController = new screenController();