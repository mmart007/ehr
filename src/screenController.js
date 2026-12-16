import {DisplayRequests} from './displayRequests.js';
import {Request} from './requests.js';
import { ARCHIVED_REQUESTS, REQUEST_FIELDS } from './config.js';
import './requests_styles.css';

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

        this.schedule.addEventListener('click', (event) => {
            this.openSummaryPage(event);
        })

        this.renderSavedRequests();        
    }
    
    renderSavedRequests() {
        Object.values(this.requests).forEach((request) => {
            this.displayRequest(this.requestDisplay.createRequestDiv(request));
        });
        this.toggleEditStatus();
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
        this.toggleEditStatus();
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
        REQUEST_FIELDS.forEach(({name, prop}) => {
                const control = card.querySelector(`[name="${name}"]`);
                if (control) req[prop] = control.value;
            });
 
            req.version += 1;
            req.savedAt = new Date().toISOString();
            card.dataset.urgency = req.urgency.toLowerCase();
            card.querySelector('.request-checkbox').checked = false;
    }

    deleteRequests (card, req) {
        const deleteRecord = Request.createDeletionRecord(req);
        this.deletedRequests.push(deleteRecord);
        delete this.requests[card.dataset.id]
        card.remove();
    }

    saveArchive() {
        localStorage.setItem(ARCHIVED_REQUESTS, JSON.stringify(this.deletedRequests));
    }

    openSummaryPage(event){
        const summaryBtn = event.target.closest('.add-detail-button');
        if (!summaryBtn) return;
        
        event.preventDefault();

        const row = summaryBtn.closest('.request-card');
        const urlReqID = this.requests[row.dataset.id].requestID;
        if(!urlReqID) return;

        window.location.href = `requestSummary?requestId=${encodeURIComponent(urlReqID)}`;
    }
}

new ScreenController();