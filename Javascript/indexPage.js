const saveButton = document.getElementById("saveButton");
const closeButton1 = document.getElementById("closeButton1");
const closeButton2 = document.getElementById("closeButton2");
const modalForm = document.getElementById("modalForm");
const dashboard = document.getElementById("dashboard");
const completedTasks = document.getElementById("completedTasks");
const dashboardLink = document.getElementById("dashboardLink");
const completedTasksLink = document.getElementById("completedTasksLink");
const ascending = document.getElementById("ascending");
const descending = document.getElementById("descending");
const removeSort = document.getElementById("removeSort");

saveButton.addEventListener("click", insertTask);
saveButton.addEventListener("click", resetModal);
closeButton1.addEventListener("click", resetModal);
closeButton2.addEventListener("click", resetModal);
modalForm.addEventListener("input", formValidation);
dashboardLink.addEventListener("click", showDashboard);
completedTasksLink.addEventListener("click", showCompletedTasks);
ascending.addEventListener("click", sortTableAscending);
descending.addEventListener("click", sortTableDescending);
removeSort.addEventListener("click", unsortedTable);

const createQuery = `CREATE TABLE taskdata (
    task_id INTEGER PRIMARY KEY,
    task_name TEXT,
    description TEXT,
    category TEXT,
    priority TEXT,
    due_date TEXT,
    status TEXT
)`;

var dbAPI = new DB(createQuery);


// This function adds a task
function insertTask() {
    var taskID = Date.now();
    var description = document.getElementById("description").value;
    var taskName = document.getElementById("taskName").value;
    var category = document.getElementById("categoryDropDown").value;
    var priority = document.getElementById("priorityDropDown").value;
    var dueDate = document.getElementById("dueDate").value;
    var status="Open";
    dbAPI.insert("INSERT INTO taskdata VALUES (?, ?, ?, ?, ?, ?,?)", [taskID, taskName, description, category, priority, dueDate, status]);
    queryData("Open");
}

// This function changes the status o tasks from open to done
function moveToComplete(taskName) {
    dbAPI.update("UPDATE taskdata SET status = 'Done' WHERE task_name = ?", [taskName]);
    queryData("Open");
}

// This function checks if the task can be created
function formValidation() {
    const error = document.querySelector(".error");
    const taskName = document.getElementById("taskName").value;
    const dueDate = document.getElementById("dueDate").value;
    var result = dbAPI.select("SELECT task_name FROM taskdata WHERE task_name = ?", [taskName]);
    if (result.length === 0) {
        if (taskName !== '' && dueDate !== '') {
            saveButton.disabled = false;
        } else {
            saveButton.disabled = true;
        }
    error.style.display = "none";
  }
  else {
    error.textContent = "Task name already existed. Try with a different name.";
    error.style.display = "block";
    saveButton.disabled = true;
  }
}

// This function clears the form after the save/close button is clicked
function resetModal(){
    modalForm.reset();
    document.querySelector(".error").style.display="none";
    saveButton.disabled = true;
}

// This funcions opens the dashboard table
function showDashboard(){
    queryData("Open");
    dashboard.classList.add("show");
    completedTasks.classList.remove("show");
    dashboardLink.classList.add("active");
    completedTasksLink.classList.remove("active");
}

// This function opens the completed tasks table
function showCompletedTasks(){
    queryData("Done");
    completedTasks.classList.add("show");
    dashboard.classList.remove("show");
    completedTasksLink.classList.add("active");
    dashboardLink.classList.remove("active");
}

// This function deletes a task
function deleteTask(taskName) {
    dbAPI.delete("DELETE FROM taskdata WHERE task_name = ?", [taskName]);
    if(dashboard.classList.contains("show")){
        queryData("Open");
    }
    else{
        queryData("Done");
    }
 }

 // This function sorts the tasks by ascending date order
function sortTableAscending(){
    let element, result, statusValue;
    if (dashboard.classList.contains("show")) {
        element = document.querySelector(".dashBoardTable");
        result = dbAPI.selectAll("SELECT task_name AS 'Task name', description AS 'Description', category AS 'Category', priority AS 'Priority', due_date AS 'Due date' FROM taskdata WHERE status='Open' ORDER BY due_date ASC");
        statusValue = "Open";
    }
    else {
        element = document.querySelector(".completedTasksTable");
        result = dbAPI.selectAll("SELECT task_name AS 'Task name', description AS 'Description', category AS 'Category', priority AS 'Priority', due_date AS 'Due date' FROM taskdata WHERE status='Done' ORDER BY due_date ASC");
        statusValue = "Done";
    }
    renderTable(statusValue, element, result);
}

// This funcion sorts the table by descending dates order
function sortTableDescending(){
    let element, result, statusValue;
    if (dashboard.classList.contains("show")) {
        element = document.querySelector(".dashBoardTable");
        result = dbAPI.selectAll("SELECT task_name AS 'Task name', description AS 'Description', category AS 'Category', priority AS 'Priority', due_date AS 'Due date' FROM taskdata WHERE status='Open' ORDER BY due_date DESC");
        statusValue = "Open";
    }
    else {
        element = document.querySelector(".completedTasksTable");
        result = dbAPI.selectAll("SELECT task_name AS 'Task name', description AS 'Description', category AS 'Category', priority AS 'Priority', due_date AS 'Due date' FROM taskdata WHERE status='Done' ORDER BY due_date DESC");
        statusValue = "Done";
    }
    renderTable(statusValue, element, result);
}

// This function removes any sort table type
function unsortedTable(){
    if(dashboard.classList.contains("show")){
        queryData("Open");
    }
    else{
        queryData("Done");
    }
}

function queryData(statusValue) {
  let element, result;
  if (statusValue === "Open") {
    element = document.querySelector(".dashBoardTable");
    result = dbAPI.selectAll("SELECT task_name AS 'Task name', description AS 'Description', category AS 'Category', priority AS 'Priority', due_date AS 'Due date' FROM taskdata WHERE status='Open' ORDER BY task_id DESC");
  } else {
    element = document.querySelector(".completedTasksTable");
    result = dbAPI.selectAll("SELECT task_name AS 'Task name', description AS 'Description', category AS 'Category', priority AS 'Priority', due_date AS 'Due date' FROM taskdata WHERE status='Done' ORDER BY task_id DESC");
  }
  renderTable(statusValue, element, result);
}


function renderTable(statusValue, element, result) {
    if (result.length === 0) {
    element.innerHTML = '<tr class="bg-light-pink text-dark"><th></th><th>Task name</th><th>Description</th><th>Category</th><th>Priority</th><th>Due date</th><th></th></tr>';
    return;
    }
    let headerString = '<th></th>';
    result[0].columns.forEach((headerValue) => {
    headerString += `<th>${headerValue}</th>`;
    });
    headerString += '<th> </th>';
    headerString = `<tr>${headerString}</tr>`;

    let rowString = "", tableRows = "";
    result[0].values.forEach((row) => {
    
    if (statusValue === "Open") {
        rowString = `<td> <input class="form-check-input" type="checkbox" value="" onchange="moveToComplete('${String(row[0]).replace(/'/g, "\\'")}')"> </td>`;
    }
    else {
        rowString = '<td> <input class="form-check-input" type="checkbox" value="" checked disabled> </td>';
    }

    row.forEach((cellValue) => {
        rowString += `<td>${cellValue}</td>`;
    });
    rowString += `<td><button class="btn bg-pink text-dark" onclick="deleteTask('${String(row[0]).replace(/'/g, "\\'")}')">Delete</button></td>`;
    rowString = `<tr>${rowString}</tr>`;
    tableRows += rowString;
    });

    let tableString = headerString + tableRows;
    element.innerHTML = tableString;
}
