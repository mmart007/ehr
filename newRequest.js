class Request {
    constructor(patient, date, urgency, serviceCategory, description) {
        this.patient = patient;
        this.requestDate = date;
        this.urgency = urgency;
        this.serviceCategory = serviceCategory;
        this.description = description;
        this.status = 'pending';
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
        //this.patient = patient;
        this.layout = layout;

        this.requestContainer = document.createElement('div');
        this.patient = document.createElement('p');
        this.requestDate = document.createElement('p');
        this.urgency = document.createElement('p');
        this.serviceCategory = document.createElement('p');
        this.description = document.createElement('p');
    }

    createRequestDiv(request) {
        const requestContainer = document.createElement('div');
        requestContainer.classList.add('request-card');

        const fields = [
            ...(this.layout === 'patient' ? [['patient', request.patient]] : []),
            ['date', request.requestDate],
            ['urgency', request.urgency],
            ['category', request.serviceCategory],
            ['description', request.description],
            ['status', request.status],
        ];

        for (const [key, value] of fields) {
            const p = document.createElement('p');
            p.classList.add(`request-${key}`);
            p.textContent = value;
            requestContainer.appendChild(p);
        }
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
        
        this.newRequestButton.addEventListener('click', () => {
            this.openModal();
        });
        this.confirmButton.addEventListener('click', (event) => {
            event.preventDefault();
            this.createRequest();
        });
    }
    
    openModal() {
        this.inputModal.style.display = 'block';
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
        this.displayRequest(this.requestDisplay.createRequestDiv(newRequest));
        this.requestForm.reset();
        this.closeModal();
    }
    
    displayRequest(request) {
        schedule.appendChild(request);
    }
}

screenController = new screenController();