import { GOAL_FIELDS } from './config.js';


class DisplayGoals {
    constructor (){
    }

        createHeaderDiv() {
        const headerContainer = document.createElement('div');
        headerContainer.classList.add('goals-header');

        const headers = [
            ...GOAL_FIELDS.map((field) => field.header)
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

    createGoalDiv(goal) {
        const goalContainer = document.createElement('div');
        goalContainer.classList.add('goals-row', 'container-row');
        goalContainer.dataset.id = goal.goalID;

        GOAL_FIELDS.forEach((field) => {
            const control = this.createFieldControl(field, goal[field.prop]);
            goalContainer.appendChild(control);
        });
        
        const completeGoal = document.createElement('button');
        completeGoal.type = 'button';
        completeGoal.classList.add('goal-options', 'complete-btn');
        completeGoal.textContent = 'Mark complete';

        const deleteGoal = document.createElement('button');
        deleteGoal.type = 'button';
        deleteGoal.classList.add('goal-options', 'delete-btn');
        deleteGoal.textContent = 'Delete';

        goalContainer.append(completeGoal, deleteGoal);

        return goalContainer;
    }
}

export {DisplayGoals}