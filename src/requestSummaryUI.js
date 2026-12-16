import {DisplayGoals} from './displayGoals.js';
import {CareGoals} from './careGoals.js';
import {DisplayRecords} from './displayServices.js';
import {ServiceRecords} from './serviceRecords.js';
import {Request} from './requests.js';
import { ARCHIVED_GOALS, GOAL_FIELDS, ARCHIVED_RECORDS, RECORD_FIELDS } from './config.js';
import './requestSummaryStyles.css'; 


class RequestSummaryUI {
    constructor (){
        this.activeRequest = this.loadActiveRequest(); 
        this.patient = document.querySelector('#patient')
        this.curRequestSummary = document.querySelector('#request-summary');
        
        this.goalDisplay = new DisplayGoals();
        this.goals = CareGoals.loadGoals();
        this.deletedGoals = this.loadArchive(ARCHIVED_GOALS);

        this.recordDisplay = new DisplayRecords();
        this.records = ServiceRecords.loadRecords();
        this.deletedRecords = this.loadArchive(ARCHIVED_RECORDS);
        
        this.userMode = document.querySelector('#user-mode');      
        this.currentGoals= document.querySelector('#current-goals');
        this.newGoal = document.querySelector('#plan-goal');
        this.newTargetDate = document.querySelector('#plan-target-date');
        this.newGoalNotes = document.querySelector('#plan-notes');
        this.addGoalButton = document.querySelector('#add-plan-item');
        this.goalsSection = document.querySelector('#goal-fieldset');
        
        this.recordsSection = document.querySelector('#services-summary');
        this.serviceDate = document.querySelector('#service-date');
        this.addRecordButtons = document.querySelectorAll('.add-record');        
            
        this.addGoalButton.addEventListener('click', (event) => {
            event.preventDefault();
            this.createGoal();
        });

        this.addRecordButtons.forEach((button)=> {
            button.addEventListener('click', (event) => {
            event.preventDefault();
            const fieldset = event.currentTarget.closest('fieldset');
            this.createRecord(fieldset);
            });
        }) 

        this.userMode.addEventListener('change', () => {
            this.toggleEditStatus();
        })

        this.currentGoals.addEventListener('click', (event) => {
            const clickedButton = event.target.closest('.goal-options')
            if (!clickedButton) return;

            const row = clickedButton.closest('.goals-row');
            const goal = this.goals[row.dataset.id];
            if(!goal) return;

            this.archiveLastVersion(goal); 

            if(clickedButton.classList.contains('delete-btn')){
                this.deleteGoals(row, goal);
            };

            if(clickedButton.classList.contains('complete-btn')){
                this.saveEditedRequests(row,goal);
                this.markCompleted(row,goal);
            }
        })

        this.recordsSection.addEventListener('click', (event) => {
            const clickedButton = event.target.closest('.record-options')
            if (!clickedButton) return;

            const row = clickedButton.closest('.records-row');
            const record = this.records[row.dataset.id];
            if(!record) return;

            this.archiveLastVersionRecord(record); 
            this.deleteRecords(row, record);
        })

        this.populateRequestHeader();
        this.renderSavedGoals(); 
        this.renderSavedRecords();
        this.populateDefaultDate();       
    }
    
    loadActiveRequest() {
        const params = new URLSearchParams(window.location.search);
        const requestId = params.get('requestId');
        if (!requestId) return null;

        const allRequests = Request.loadRequests();
        return allRequests[requestId] || null;
    }

    populateRequestHeader() {
        if (!this.activeRequest) return;

        if (this.patient) {
            this.patient.textContent += this.activeRequest.patient;
        }

        if (this.curRequestSummary) {
            this.curRequestSummary.textContent = 
                `${this.activeRequest.serviceCategory} (${this.activeRequest.urgency} Urgency) — Due ${this.activeRequest.dueDate}: ${this.activeRequest.description}`;
        }
    }

    renderSavedGoals() {
        if (!this.activeRequest) return;

        Object.values(this.goals)
        .filter((goal) => goal.requestID === this.activeRequest.requestID)
        .forEach((goal) => {
            this.displayGoal(this.goalDisplay.createGoalDiv(goal));
        });

        this.toggleEditStatus();
    }

    populateDefaultDate() {
        document.querySelectorAll(".default-today").forEach((input) => {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        input.value = `${y}-${m}-${d}`;
        });
    }

    renderSavedRecords() {
        if (!this.activeRequest) return;

        Object.values(this.records)
        .filter((record) => record.requestID === this.activeRequest.requestID)
        .forEach((record) => {
            this.displayRecords(this.recordDisplay.createRecordDiv(record));
        });

        this.toggleEditStatus();
    }

    loadArchive(file) {
        try {
            const raw = localStorage.getItem(file);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
            
        } catch (err) {
            console.error(`loadArchive of ${file} failed: ${err}`);
            return [];
        }
    }
    
    createGoal() {
        const requestID = this.activeRequest.requestID;
        const patient = this.patient.value;
        const targetDate = this.newTargetDate.value;
        const goal = this.newGoal.value;
        const notes = this.newGoalNotes.value; 
        
        const newGoal = new CareGoals(requestID, patient, targetDate, goal, notes);
        
        this.goals[newGoal.goalID] = newGoal;
        CareGoals.saveGoals(this.goals);
        
        this.displayGoal(this.goalDisplay.createGoalDiv(newGoal));
        this.newGoal.value = '';
        this.newGoalNotes.value = '';
        this.populateDefaultDate();
    }
    
    displayGoal(row) {
        if (this.currentGoals.children.length===0) {
            this.currentGoals.appendChild(this.goalDisplay.createHeaderDiv());
        }
        if (row.querySelector('[name="status"]').value === 'complete') {
            this.disableOptions(row);
            };
        
        this.currentGoals.appendChild(row);
        this.toggleEditStatus();
    }

    toggleEditStatus() {
        const isEditing = this.userMode.value === 'edit';
        
        const fields = document.querySelectorAll('.cell-input');

        fields.forEach((field) => {
            field.disabled = !isEditing;
            field.classList.toggle('is-editable', isEditing);
            if ('readOnly' in field) {
            field.readOnly = !isEditing;
            }
        });
    }

    archiveLastVersion (goal) {
        if (!goal) return;

        goal.history ??= [];
        goal.history.push({
            requestID: goal.requestID,
            goalID: goal.goalID,
            version: goal.version,
            savedAt: goal.savedAt,
            status: goal.status,
            patient: goal.patient,
            targetDate: goal.targetDate,
            goal: goal.goal,
            notes: goal.notes,
            });
    }

    saveEditedRequests(card, goal) {
        GOAL_FIELDS.forEach(({name, prop}) => {
                const control = card.querySelector(`[name="${name}"]`);
                if (control) goal[prop] = control.value;
            });
 
            goal.version += 1;
            goal.savedAt = new Date().toISOString();
    }

    deleteGoals (card, goal) {
        const deleteRecord = CareGoals.createDeletionRecord(goal);
        this.deletedGoals.push(deleteRecord);
        
        delete this.goals[card.dataset.id]
        CareGoals.saveGoals(this.goals);
        this.saveArchive(ARCHIVED_GOALS, this.deletedGoals);
        
        card.remove();

        if (this.currentGoals.querySelectorAll('.goals-row').length === 0) {
        this.currentGoals.textContent = '';
    }
}

    saveArchive(file, array) {
        localStorage.setItem(file, JSON.stringify(array));
    } 

    markCompleted(row,goal){
        row.querySelector('[name="status"]').value = 'complete';
        this.disableOptions(row);
        goal.status = 'complete';
        CareGoals.saveGoals(this.goals);
    }

    disableOptions(row){
        row.querySelectorAll('.goal-options').forEach((field) => {
                field.style.display = 'none';
        }); 
    }
    
    createRecord(fieldset) {
        if(!this.activeRequest || !fieldset) return; 
        const categoryInput = fieldset.querySelector('.record-category');
        const typeInput = fieldset.querySelector('.service-type');
        const resultInput = fieldset.querySelector('.service-result');
        const notesInput = fieldset.querySelector('.service-notes');
        
        const newRecord = new ServiceRecords(
            this.activeRequest.requestID, 
            this.serviceDate.value,
            categoryInput.value,
            typeInput.value,
            resultInput.value,
            notesInput.value
        );
        
        this.records[newRecord.recordID] = newRecord;
        ServiceRecords.saveRecords(this.records);
        
        this.displayRecords(this.recordDisplay.createRecordDiv(newRecord));
        categoryInput.value = '';
        typeInput.value = '';
        resultInput.value='';
        notesInput.value='';
        this.populateDefaultDate();
    }
    
    displayRecords(row) {
        if (this.recordsSection.querySelectorAll('.records-row').length === 0) {
            this.recordsSection.appendChild(this.recordDisplay.createHeaderDiv());
            this.recordsSection.style.display = 'grid';
        }
        this.recordsSection.appendChild(row);
        this.toggleEditStatus();
    }

    archiveLastVersionRecord (record) {
        if (!record) return;

        record.history ??= [];
        record.history.push({
            requestID: record.requestID,
            recordID: record.recordID,
            version: record.version,
            savedAt: record.savedAt,
            serviceDate: record.serviceDate,
            serviceCategory: record.serviceCategory,
            serviceType: record.serviceType,
            serviceResult: record.serviceResult,
            serviceNotes: record.serviceNotes,
            });
    }

    deleteRecords (card, record) {
        const deleteRecord = ServiceRecords.createDeletionRecord(record);
        this.deletedRecords.push(deleteRecord);
        
        delete this.records[card.dataset.id]
        ServiceRecords.saveRecords(this.records);
        this.saveArchive(ARCHIVED_RECORDS, this.deletedRecords);
        
        card.remove();

        if (this.recordsSection.querySelectorAll('.records-row').length === 0) {
        this.recordsSection.style.display = 'none';
        this.recordsSection.querySelector('.records-header').remove();
    }
}
}

new RequestSummaryUI ();