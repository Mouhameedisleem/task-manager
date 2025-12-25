document.addEventListener('DOMContentLoaded', function() {
    //selection des elements DOM
    const taskInput =document.getElementById('task')
    const addBtn =document.getElementById('addBtn')
    const themeToggle =document.getElementById('themeToggle')
    const taskList =document.getElementById('list')
    //initialisation des tâches depuis tableau vide
    let tasks =JSON.parse(localStorage.getItem('tasks')) || [];
    // verifier et appliquer le thème 
    const savedTheme= localStorage.getItem('theme');
    if (savedTheme ==='dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️'; // Icone soleil 
    }
    renderTasks();
    //ajouter une tâche
    addBtn.addEventListener('click', addTask);
    // ajouter avec la touche entrer
    taskInput.addEventListener('keypress', function(e) {
        if (e.key=== 'Enter') addTask();
    });
    // changer le thème
    themeToggle.addEventListener('click', toggleTheme);
    // fonction pour ajouter une tache
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') {
            showMessage('Please enter a task!', 'error');
            return;
        }
        const task = {
            id: Date.now(), 
            text: taskText,
            completed: false
        };
    
        tasks.push(task);
        saveTasks();
        renderTasks();
        
        taskInput.value = '';
        taskInput.focus();
        showMessage('Task added successfully!', 'success');
    }
    
    // fonction changer le thème
    function toggleTheme() {
        // ajouter/supprimer la classe dark-mode sur le body
        document.body.classList.toggle('dark-mode');
        // changer l'icône du bouton
        if (document.body.classList.contains('dark-mode')) {
            themeToggle.textContent ='☀️'; 
            localStorage.setItem('theme', 'dark'); 
        } else {
            themeToggle.textContent ='🌙'; 
            localStorage.setItem('theme', 'light');
        }
    }
    // fnction pour afficher les taches
    function renderTasks() {
        taskList.innerHTML = '';
        // message si aucune tache
        if (tasks.length=== 0) {
            taskList.innerHTML= '<p class="empty-state" style="text-align: center; color: var(--text-muted); padding: 20px;">No tasks yet. Add one above!</p>';
            updateTaskCounter();
            return;
        }
        tasks.forEach(task => {
            const li =document.createElement('li'); 
            // creer le span avec le texte de la tâche
            const span =document.createElement('span');
            span.textContent =task.text;
            if (task.completed) {
                li.classList.add('completed');
            } 
            //evenement: Toggle complétion
            span.addEventListener('click', () => toggleTask(task.id));
            // creer le groupe de boutons
            const buttonGroup = document.createElement('div');
            buttonGroup.className = 'button-group';
            
            // bouton editer
            const editBtn =document.createElement('button');
            editBtn.className ='edit';
            editBtn.textContent ='Edit';
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Empêche la propagation à l'élément parent
                editTask(task.id);
            });
           // bouton supprimer
            const deleteBtn =document.createElement('button');
            deleteBtn.className ='delete';
            deleteBtn.textContent ='X';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTask(task.id, li);
            });
            // ajouter les boutons au groupe
            buttonGroup.appendChild(editBtn);
            buttonGroup.appendChild(deleteBtn);
            // ajouter les elements au li
            li.appendChild(span);
            li.appendChild(buttonGroup);
            // ajouter le li à la liste
            taskList.appendChild(li);
        });
        
        updateTaskCounter();
    }
    
    //Fonction pour basculer l'état de complétion
    function toggleTask(id) {
        tasks= tasks.map(task => 
            task.id=== id ? { ...task, completed: !task.completed } : task
        );//... :Crée une copie de l'objet task
        saveTasks();
        renderTasks();
    }
    
    //fonction pour éditer une tâche
    function editTask(id) {
        const task = tasks.find(t => t.id === id);
        if (!task) return;
        const newText = prompt('Edit your task:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            saveTasks();
            renderTasks();
            showMessage('Task updated!', 'success');
        }
    }
    //fonction supprimer une tâche
    function deleteTask(id, element) {
        if (!confirm('Are you sure you want to delete this task?')) return;
        element.classList.add('fade-out');
        setTimeout(() => {
            tasks =tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
            showMessage('Task deleted!', 'error');
        }, 300);
    }
    //sauvegarder les tâches
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    //mettre à jour le compteur de tâches
    function updateTaskCounter() {
        let counter = document.querySelector('.task-counter');
        if (!counter) {
            counter = document.createElement('div');
            counter.className = 'task-counter';
            document.querySelector('.app').appendChild(counter);
        }
        const completed = tasks.filter(t => t.completed).length;
        const total = tasks.length;
        counter.textContent = `${completed} of ${total} tasks completed`;
    }
    
    //afficher un message temporaire
    function showMessage(message, type) {
        //supprimer les anciens messages
        const oldMessage = document.querySelector('.message');
        if (oldMessage) oldMessage.remove();
        
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;
        
        if (type ==='success') {
            messageEl.style.background ='var(--gradient-success)';
        } else {
            messageEl.style.background ='linear-gradient(135deg, var(--danger-color), var(--danger-hover))';
        }
        document.body.appendChild(messageEl);
        //supprimer après 3 secondes
        setTimeout(() => {
            messageEl.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => messageEl.remove(), 300);
        }, 3000);
    }
    //ajouter les styles d'animation pour les messages
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
});