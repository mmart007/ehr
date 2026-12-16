const ACTIVE_REQUESTS = 'ehr_requests_v1';
const ARCHIVED_REQUESTS = 'deleted_ehr_requests_v1';
const ACTIVE_GOALS = 'active_careGoals_v1';
const ARCHIVED_GOALS = 'deleted_careGoals_v1';
const ACTIVE_RECORDS = 'active_serviceRecords_v1';
const ARCHIVED_RECORDS = 'deleted_serviceRecords_v1';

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

const GOAL_FIELDS = [
    { name: 'target-date', prop: 'targetDate', header: 'Target date', inputType: 'date' },
    { name: 'goal', prop: 'goal', header: 'Goal', inputType: 'text' },
    { name: 'status', prop: 'status', header: 'Status', inputType: 'text' },
    { name: 'notes', prop: 'notes', header: 'Notes', inputType: 'textarea' },
];

const RECORD_FIELDS = [
    { name: 'service-date', prop: 'serviceDate', header: 'Service date', inputType: 'date' },
    { name: 'service', prop: 'serviceType', header: 'Service', inputType: 'text' },
    { name: 'result', prop: 'serviceResult', header: 'Result', inputType: 'text' },
    { name: 'notes', prop: 'serviceNotes', header: 'Notes', inputType: 'textarea' },
]

export {ACTIVE_REQUESTS, 
    ARCHIVED_REQUESTS, 
    ACTIVE_GOALS, 
    ARCHIVED_GOALS,
    ACTIVE_RECORDS,
    ARCHIVED_RECORDS, 
    REQUEST_FIELDS,
    GOAL_FIELDS,
    RECORD_FIELDS
}