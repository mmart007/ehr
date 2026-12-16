import { RECORD_FIELDS } from './config.js';


class DisplayRecords {
    constructor (){
    }

        createHeaderDiv() {
        const headerContainer = document.createElement('div');
        headerContainer.classList.add('records-header');

        const headers = [
            ...RECORD_FIELDS.map((field) => field.header)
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

    createRecordDiv(record) {
        const recordContainer = document.createElement('div');
        recordContainer.classList.add('records-row', 'container-row');
        recordContainer.dataset.id = record.recordID;

        RECORD_FIELDS.forEach((field) => {
            const control = this.createFieldControl(field, record[field.prop]);
            recordContainer.appendChild(control);
        });
        
        const deleteRecord = document.createElement('button');
        deleteRecord.type = 'button';
        deleteRecord.classList.add('record-options', 'delete-btn');
        deleteRecord.textContent = 'Delete';

        recordContainer.append(deleteRecord);

        return recordContainer;
    }
}

export {DisplayRecords}