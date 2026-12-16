import { REQUEST_FIELDS } from './config.js';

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

    createFieldControl(field, value) {
        const safeValue = value ?? '';
        let control;

        if (field.inputType === 'select') {
            control = document.createElement('select');
            (field.options ?? []).forEach(({ value: optValue, label }) => {
                const option = document.createElement('option');
                option.value = optValue;
                option.textContent = label;
                control.appendChild(option);
            });
        } else if (field.inputType === 'textarea') {
            control = document.createElement('textarea');
        } else {
            control = document.createElement('input');
            control.type = field.inputType ?? 'text';
        }

        control.name = field.name;
        control.value = safeValue;
        control.classList.add('cell-input');
        return control;
    }

    createRequestDiv(request) {
        const requestContainer = document.createElement('div');
        requestContainer.classList.add('request-card');
        requestContainer.dataset.id = request.requestID;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.classList.add('request-checkbox');
        requestContainer.appendChild(checkbox);

        REQUEST_FIELDS.forEach((field) => {
            const control = this.createFieldControl(field, request[field.prop]);
            requestContainer.appendChild(control);
        });
        
        const addReviewDetails = document.createElement('button');
        addReviewDetails.type='button';
        addReviewDetails.classList.add('add-detail-button');
        addReviewDetails.textContent = 'View/Document Care';
        requestContainer.appendChild(addReviewDetails);
        
        requestContainer.dataset.urgency = request.urgency.toLowerCase();
        return requestContainer;
    }
}

export {DisplayRequests}