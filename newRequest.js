class Request {
    constructor(patient, date, urgency, serviceCategory, description) {
        this.patient = patient;
        this.requestDate = date;
        this.urgency = urgency;
        this.serviceCategory = serviceCategory;
        this.description = description;
        this.status = 'pending';
        this.version = 1;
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

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.classList.add('request-checkbox');
 
        requestContainer.appendChild(checkbox);

        const fields = [
            ...(this.layout === 'patient' ? [['patient', request.patient]] : []),
            ['due-date', request.requestDate],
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
            cellControl.value = defaultStatus;
            } else {
                const form = document.querySelector('#new-request-form');
                const original = form.elements[name];
            if (!original) return;

            cellControl = original.cloneNode(true);
            cellControl.removeAttribute('id');
            cellControl.value = original.value;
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
        
        this.schedule.addEventListener('change', (event) => {
            this.toggleHiddenActions(event.target)
        })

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
        })

        this.deleteButton.addEventListener('click', () => {
            // Get all checked boxes
            const checkedBoxes = this.schedule.querySelectorAll('.request-checkbox:checked');
  
            // Map them to their parent elements with a class of request-card
            const checkedRows = Array.from(checkedBoxes).map(box => box.closest('.request-card'));

            // Example: Log row IDs or remove the rows
            checkedRows.forEach(row => {
                row.remove(); 
            });
        })
    }
    
    openModal() {
        this.inputModal.style.display = 'block';
        patient.focus();
    }

    closeModal() {
        this.inputModal.style.display = 'none';
    }

    toggleHiddenActions(target) {
        if(target.classList.contains('request-checkbox')){
                const anyChecked = Boolean(this.schedule.querySelector('.request-checkbox:checked'));
                anyChecked ? 
                    this.hiddenActions.forEach(action => action.style.display = 'inline-block') : 
                    this.hiddenActions.forEach(action => action.style.display = 'none');
            }
    }

    handleAction(target) {

    }

    createRequest() {
        const patient = this.patient.value;
        const date = this.dueDate.value;
        const urgency = this.urgency.value;
        const serviceCategory = this.serviceCategory.value;
        const description = this.description.value; 
        
        const newRequest = new Request(patient, date, urgency, serviceCategory, description);
        this.displayRequest(this.requestDisplay.createRequestDiv(newRequest));
        this.requestForm.reset();
        this.closeModal();
    }
    
    displayRequest(request) {
        if (this.schedule.children.length===0) {
            this.schedule.appendChild(this.requestDisplay.createHeaderDiv());
        }
        schedule.appendChild(request);
    }
}

screenController = new screenController();