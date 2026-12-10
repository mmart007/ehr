const ACTIVE_REQUESTS = 'ehr_requests_v1';
const ARCHIVED_REQUESTS = 'deleted_ehr_requests_v1';
const REQUEST_FIELDS = [
    { name: 'patient', prop: 'patient', header: 'Patient', inputType: 'text' },
    { name: 'due-date', prop: 'dueDate', header: 'Due date', inputType: 'date' },
    {
        name: 'urgency',
        prop: 'urgency',
        header: 'Urgency',
        inputType: 'select',
        options: [
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
        ],
    },
    { name: 'status', prop: 'status', header: 'Status', inputType: 'text' },
    {
        name: 'service-category',
        prop: 'serviceCategory',
        header: 'Category',
        inputType: 'select',
        options: [
            { value: 'Primary care', label: 'Primary Care' },
            { value: 'Specialty', label: 'Specialty' },
            { value: 'Emergency', label: 'Emergency' },
        ],
    },
    { name: 'description', prop: 'description', header: 'Description', inputType: 'textarea' },
];

export {ACTIVE_REQUESTS, ARCHIVED_REQUESTS, REQUEST_FIELDS}