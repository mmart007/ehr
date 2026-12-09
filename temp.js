class ScreenController {
  constructor() {
    this.requestDisplay = new DisplayRequests('patient');
    this.requests = Request.loadAll();

    this.schedule = document.querySelector('#schedule');
    this.inputModal = document.querySelector('#new-request-modal');
    this.requestForm = document.querySelector('#new-request-form');
    this.newRequestButton = document.querySelector('#make-request');
    this.patient = document.querySelector('#patient');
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

    this.actionSelector.addEventListener('change', () => {
      this.toggleEditStatus();
    });

    this.saveEditsButton.addEventListener('click', () => {
      this.saveEditedRequests();
    });

    this.deleteButton.addEventListener('click', () => {
      this.schedule
        .querySelectorAll('.request-checkbox:checked')
        .forEach((box) => {
          const row = box.closest('.request-card');
          if (!row) return;

          delete this.requests[row.dataset.id];
          row.remove();
        });

      Request.saveAll(this.requests);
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

  saveEditedRequests() {
    const fieldMap = {
      patient: 'patient',
      'due-date': 'requestDate',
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

        Object.entries(fieldMap).forEach(([name, prop]) => {
          const control = card.querySelector(`[name="${name}"]`);
          if (control) req[prop] = control.value;
        });

        req.version += 1;
        card.dataset.urgency = req.urgency.toLowerCase();
        box.checked = false;
      });

    Request.saveAll(this.requests);
    this.syncBulkUI();
  }

  createRequest() {
    const newRequest = new Request(
      this.patient.value,
      this.dueDate.value,
      this.urgency.value,
      this.serviceCategory.value,
      this.description.value
    );

    this.requests[newRequest.requestID] = newRequest;
    Request.saveAll(this.requests);

    this.displayRequest(this.requestDisplay.createRequestDiv(newRequest));
    this.requestForm.reset();
    this.closeModal();
  }

  displayRequest(request) {
    if (this.schedule.children.length === 0) {
      this.schedule.appendChild(this.requestDisplay.createHeaderDiv());
    }
    this.schedule.appendChild(request);
  }
}

const controller = new ScreenController();