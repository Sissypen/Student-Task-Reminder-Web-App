let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editIndex = null;

/* Page Navigation */
function showPage(id){
    document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    document.querySelectorAll(".sidebar nav a").forEach(a=>a.classList.remove("active"));
    document.querySelector(`.sidebar nav a[onclick="showPage('${id}')"]`).classList.add("active");
}

/* Modal Functions */
function openTaskModal(index=null){
    editIndex=index;
    document.getElementById('taskModal').style.display='block';
    document.getElementById('modalTitle').innerText=index===null?'Add Task':'Edit Task';
    if(index!==null){
        let t=tasks[index];
        taskInput.value=t.name;
        dateInput.value=t.date;
        priorityInput.value=t.priority;
    } else { taskInput.value=''; dateInput.value=''; priorityInput.value='High'; }
}
function closeTaskModal(){ document.getElementById('taskModal').style.display='none'; }

/* Add/Save Task */
function saveTask(){
    let name=taskInput.value.trim();
    let date=dateInput.value;
    let priority=priorityInput.value;
    if(!name||!date) return alert('Fill all fields');

    if(editIndex!==null){
        tasks[editIndex]={name,date,priority,completed:tasks[editIndex].completed};
    } else { tasks.push({name,date,priority,completed:false}); }

    saveToStorage();
    closeTaskModal();
    render();
}

/* Toggle Completion */
function toggle(i){ tasks[i].completed=!tasks[i].completed; saveToStorage(); render(); }

/* Remove Task */
function removeTask(i){ tasks.splice(i,1); saveToStorage(); render(); }

/* Filter Tasks */
function filterTasks(type){
    document.querySelectorAll('.task-filters button').forEach(b=>b.classList.remove('active'));
    event.target.classList.add('active');
    render(type);
}

/* Render Tasks */
function render(filter='All'){
    let list=document.getElementById('taskList'); list.innerHTML='';
    let today=new Date().toISOString().slice(0,10);
    let now=new Date();

    // Sort tasks by date
    tasks.sort((a,b)=> new Date(a.date) - new Date(b.date));

    tasks.forEach((t,i)=>{
        if(filter==='Today' && t.date!==today) return;
        if(filter==='Upcoming' && t.date<=today) return;
        if(filter==='Completed' && !t.completed) return;

        let div=document.createElement('div'); div.className='task';
        let priorityColor=t.priority==='High'?'#ff4d4d':t.priority==='Medium'?'#ffa500':'#3cb371';
        let overdueClass=(!t.completed && new Date(t.date)<now)?'overdue':'';

        div.innerHTML=`
            <div onclick="toggle(${i})" class="${t.completed?'completed':''}">
                <b>${t.name}</b><br>
                <small>${t.date} • <span class="priority ${overdueClass}" style="background:${priorityColor}">${t.priority}</span></small>
            </div>
            <div>
                <button onclick="openTaskModal(${i})"><i class="fas fa-edit"></i></button>
                <button onclick="removeTask(${i})"><i class="fas fa-trash"></i></button>
            </div>
        `;
        list.appendChild(div);
    });

    updateDashboard();
}

/* Dashboard Update */
function updateDashboard(){
    const total=tasks.length;
    const done=tasks.filter(t=>t.completed).length;
    const todayTasks=tasks.filter(t=>t.date===new Date().toISOString().slice(0,10)).length;
    const weekTasks=tasks.filter(t=>{
        let d=new Date(t.date); let now=new Date();
        let weekStart=new Date(now.setDate(now.getDate()-now.getDay()));
        let weekEnd=new Date(weekStart); weekEnd.setDate(weekStart.getDate()+6);
        return d>=weekStart && d<=weekEnd;
    }).length;
    const percent=total?Math.round(done/total*100):0;

    document.getElementById('totalTasks').innerText=total;
    document.getElementById('completedTasks').innerText=done;
    document.getElementById('todayTasks').innerText=todayTasks;
    document.getElementById('weekTasks').innerText=weekTasks;

    const fill=document.getElementById("progressFill");
    fill.style.width=percent+"%";
    fill.innerText=percent+"%";
}

/* LocalStorage */
function saveToStorage(){ localStorage.setItem('tasks',JSON.stringify(tasks)); }

/* Initial Render */
render();