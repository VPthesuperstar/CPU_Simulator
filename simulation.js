document.addEventListener('DOMContentLoaded', function() {
    // Parse URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const algorithm = urlParams.get('algorithm');
    const data = JSON.parse(decodeURIComponent(urlParams.get('data')));
    
    // Run the appropriate simulation based on the algorithm
    switch(algorithm) {
        case 'FCFS':
            runFCFSSimulation(data.arrivalTimes, data.burstTimes);
            break;
        case 'SJF':
            runSJFSimulation(data.arrivalTimes, data.burstTimes);
            break;
        case 'SRTF':
            runSRTFSimulation(data.arrivalTimes, data.burstTimes);
            break;
        case 'Priority':
            runPrioritySimulation(data.arrivalTimes, data.burstTimes, data.priorities);
            break;
        case 'RoundRobin':
            runRoundRobinSimulation(data.arrivalTimes, data.burstTimes, data.timeQuantum);
            break;
        default:
            showError('Invalid algorithm selected');
    }
});
 function runFCFSSimulation(arrivalTimes, burstTimes) {
    // Create simulation container
    const simulationHTML = `
        <div class="simulation-container" id="fcfsSimulation">
            <div class="simulation-header">FCFS Simulator</div>
            
            <table class="process-table">
                <thead>
                    <tr>
                        <th>Process</th>
                        <th>Arrival Time</th>
                        <th>Burst Time</th>
                        <th>Waiting Time</th>
                        <th>Turnaround Time</th>
                    </tr>
                </thead>
                <tbody id="processTableBody"></tbody>
            </table>
            
            <div class="simulation-section">
                <h2>Status Bar</h2>
                <div id="simulationRows"></div>
            </div>
            
            <div class="stats-container">
                <div class="stat-row">
                    <span class="stat-label">Average Waiting Time:</span>
                    <span id="avgWaitingTime" class="stat-value"></span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Average Turnaround Time:</span>
                    <span id="avgTurnaroundTime" class="stat-value"></span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Total Execution Time:</span>
                    <span id="totalExecutionTime" class="stat-value"></span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">CPU Idle Time:</span>
                    <span id="cpuIdleTime" class="stat-value"></span>
                </div>
            </div>
            
            <button id="simulationControlButton" class="control-button">Start Simulation</button>
        
            </div>
    `;
    
    // Add to DOM
    document.body.insertAdjacentHTML('beforeend', simulationHTML);
    
    // Initialize UI
    const processTableBody = document.getElementById('processTableBody');
    const simulationRows = document.getElementById('simulationRows');
    
    // Create process table rows
    arrivalTimes.forEach((arrival, i) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>P${i}</td>
            <td>${arrival}</td>
            <td>${burstTimes[i]}</td>
            <td id="waitingTime${i}"></td>
            <td id="turnaroundTime${i}"></td>
        `;
        processTableBody.appendChild(row);
    });
    
    // Create simulation rows
    arrivalTimes.forEach((_, i) => {
        const row = document.createElement('div');
        row.className = 'simulation-row';
        row.innerHTML = `
            <div class="process-label">P${i}:</div>
            <div class="progress-container">
                <div id="progressBar${i}" class="progress-bar"></div>
            </div>
            <div id="remainingTime${i}" class="remaining-time">${burstTimes[i]}ms</div>
        `;
        simulationRows.appendChild(row);
    });
    
    // Setup control button
    const controlButton = document.getElementById('simulationControlButton');
    controlButton.addEventListener('click', startFCFSAnimation);
    
    // FCFS Algorithm with Animation
    async function startFCFSAnimation() {
        controlButton.disabled = true;
        controlButton.textContent = "Running...";
        
        const waitingTimes = new Array(arrivalTimes.length).fill(0);
        const turnaroundTimes = new Array(arrivalTimes.length).fill(0);
        let currentTime = 0;
        let idleTime = 0;
        
        // Sort processes by arrival time
        const processes = arrivalTimes.map((arrival, index) => ({
            id: index,
            arrival,
            burst: burstTimes[index]
        })).sort((a, b) => a.arrival - b.arrival);
        
        // Process each in FCFS order
        for (const process of processes) {
            // Handle idle time if CPU is waiting
            if (currentTime < process.arrival) {
                idleTime += (process.arrival - currentTime);
                currentTime = process.arrival;
            }
            
            // Animate progress bar
            const progressBar = document.getElementById(`progressBar${process.id}`);
            const remainingTime = document.getElementById(`remainingTime${process.id}`);
            
            const steps = Math.max(10, process.burst * 5);
            const stepDuration = 80; // milliseconds
            
            for (let step = 1; step <= steps; step++) {
                const progress = (step / steps) * 100;
                progressBar.style.width = `${progress}%`;
                
                const remaining = Math.max(0, process.burst - (process.burst * step / steps));
                remainingTime.textContent = `${Math.round(remaining)}ms`;
                
                await new Promise(resolve => setTimeout(resolve, stepDuration));
            }
            
            // Calculate times
            currentTime += process.burst;
            turnaroundTimes[process.id] = currentTime - process.arrival;
            waitingTimes[process.id] = turnaroundTimes[process.id] - process.burst;
            
            // Update table
            document.getElementById(`waitingTime${process.id}`).textContent = waitingTimes[process.id];
            document.getElementById(`turnaroundTime${process.id}`).textContent = turnaroundTimes[process.id];
        }
        
        // Calculate and display stats
        const avgWaitingTime = waitingTimes.reduce((sum, time) => sum + time, 0) / waitingTimes.length;
        const avgTurnaroundTime = turnaroundTimes.reduce((sum, time) => sum + time, 0) / turnaroundTimes.length;
        
        document.getElementById('avgWaitingTime').textContent = `${avgWaitingTime.toFixed(2)} ms`;
        document.getElementById('avgTurnaroundTime').textContent = `${avgTurnaroundTime.toFixed(2)} ms`;
        document.getElementById('totalExecutionTime').textContent = `${currentTime.toFixed(2)} ms`;
        document.getElementById('cpuIdleTime').textContent = `${idleTime.toFixed(2)} ms`;
        
        // Change button to exit
        controlButton.textContent = "Exit";
        controlButton.className = "control-button exit";
        controlButton.disabled = false;
        controlButton.onclick = () => {
            document.getElementById('fcfsSimulation').remove();
            window.close();
        };
    }
}

function runSJFSimulation(arrivalTimes, burstTimes) {
    // Create simulation container
    const simulationHTML = `
        <div class="simulation-container" id="sjfSimulation">
            <div class="simulation-header">SJF (Shortest Job First) Simulation</div>
            
            <table class="process-table">
                <thead>
                    <tr>
                        <th>Process</th>
                        <th>Arrival Time</th>
                        <th>Burst Time</th>
                        <th>Completion Time</th>
                        <th>Waiting Time</th>
                        <th>Turnaround Time</th>
                    </tr>
                </thead>
                <tbody id="processTableBody"></tbody>
            </table>
            
            <div class="simulation-section">
                <h2>Execution Timeline</h2>
                <div id="timeline"></div>
            </div>
            
            <div class="stats-container">
                <div class="stat-row">
                    <span class="stat-label">Average Waiting Time:</span>
                    <span id="avgWaitingTime" class="stat-value"></span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Average Turnaround Time:</span>
                    <span id="avgTurnaroundTime" class="stat-value"></span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Total Execution Time:</span>
                    <span id="totalExecutionTime" class="stat-value"></span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">CPU Idle Time:</span>
                    <span id="cpuIdleTime" class="stat-value"></span>
                </div>
            </div>
            
            <button id="simulationControlButton" class="control-button">Start Simulation</button>
        </div>
    `;
    
    // Add to DOM
    document.body.insertAdjacentHTML('beforeend', simulationHTML);
    
    // Initialize UI
    const processTableBody = document.getElementById('processTableBody');
    const timeline = document.getElementById('timeline');
    
    // Create process table rows
    arrivalTimes.forEach((arrival, i) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>P${i}</td>
            <td>${arrival}</td>
            <td>${burstTimes[i]}</td>
            <td id="completionTime${i}"></td>
            <td id="waitingTime${i}"></td>
            <td id="turnaroundTime${i}"></td>
        `;
        processTableBody.appendChild(row);
    });
    
    // Setup control button
    const controlButton = document.getElementById('simulationControlButton');
    controlButton.addEventListener('click', startSJFAnimation);
    
    // SJF Algorithm with Animation
    async function startSJFAnimation() {
        controlButton.disabled = true;
        controlButton.textContent = "Running...";
        
        const n = arrivalTimes.length;
        const completionTimes = new Array(n).fill(0);
        const turnaroundTimes = new Array(n).fill(0);
        const waitingTimes = new Array(n).fill(0);
        let currentTime = 0;
        let totalIdleTime = 0;
        let processesCompleted = 0;
        
        // Create process objects
        const processes = arrivalTimes.map((arrival, index) => ({
            id: index,
            arrival,
            burst: burstTimes[index],
            remaining: burstTimes[index],
            completed: false
        }));
        
        // Prepare timeline
        timeline.innerHTML = '<div class="timeline-header">Time 0</div>';
        
        while (processesCompleted < n) {
            // Find arrived processes with remaining burst time
            const availableProcesses = processes.filter(p => 
                !p.completed && p.arrival <= currentTime
            );
            
            if (availableProcesses.length === 0) {
                // CPU is idle
                const nextArrival = Math.min(...processes
                    .filter(p => !p.completed)
                    .map(p => p.arrival));
                const idleTime = nextArrival - currentTime;
                totalIdleTime += idleTime;
                
                // Update timeline
                timeline.insertAdjacentHTML('beforeend', 
                    `<div class="timeline-idle">Idle for ${idleTime} units</div>
                     <div class="timeline-header">Time ${nextArrival}</div>`);
                
                currentTime = nextArrival;
                continue;
            }
            
            // Find process with shortest remaining time
            availableProcesses.sort((a, b) => a.remaining - b.remaining);
            const currentProcess = availableProcesses[0];
            
            // Create timeline entry
            const timelineEntry = document.createElement('div');
            timelineEntry.className = 'timeline-entry';
            timelineEntry.innerHTML = `
                <span class="timeline-time">${currentTime}</span>
                <div class="timeline-process">P${currentProcess.id}</div>
                <div class="timeline-bar-container">
                    <div class="timeline-bar" id="timelineBar${currentProcess.id}" 
                         style="width: 0%; background-color: ${getProcessColor(currentProcess.id)}"></div>
                </div>
                <span class="timeline-remaining" id="timelineRemaining${currentProcess.id}">
                    ${currentProcess.remaining} units remaining
                </span>
            `;
            timeline.appendChild(timelineEntry);
            
            // Animate the execution
            const steps = 20;
            const stepDuration = 50;
            const increment = currentProcess.remaining / steps;
            
            for (let i = 0; i < steps; i++) {
                currentProcess.remaining -= increment;
                if (currentProcess.remaining < 0) currentProcess.remaining = 0;
                
                const progress = ((currentProcess.burst - currentProcess.remaining) / currentProcess.burst) * 100;
                document.getElementById(`timelineBar${currentProcess.id}`).style.width = `${progress}%`;
                document.getElementById(`timelineRemaining${currentProcess.id}`).textContent = 
                    `${Math.round(currentProcess.remaining * 10) / 10} units remaining`;
                
                await new Promise(resolve => setTimeout(resolve, stepDuration));
            }
            
            // Process completed
            currentTime += currentProcess.burst;
            currentProcess.completed = true;
            processesCompleted++;
            
            // Calculate times
            completionTimes[currentProcess.id] = currentTime;
            turnaroundTimes[currentProcess.id] = currentTime - currentProcess.arrival;
            waitingTimes[currentProcess.id] = turnaroundTimes[currentProcess.id] - currentProcess.burst;
            
            // Update table
            document.getElementById(`completionTime${currentProcess.id}`).textContent = currentTime;
            document.getElementById(`waitingTime${currentProcess.id}`).textContent = waitingTimes[currentProcess.id];
            document.getElementById(`turnaroundTime${currentProcess.id}`).textContent = turnaroundTimes[currentProcess.id];
            
            // Update timeline
            timeline.insertAdjacentHTML('beforeend', 
                `<div class="timeline-header">Time ${currentTime}</div>`);
        }
        
        // Calculate and display stats
        const avgWaitingTime = waitingTimes.reduce((sum, time) => sum + time, 0) / n;
        const avgTurnaroundTime = turnaroundTimes.reduce((sum, time) => sum + time, 0) / n;
        
        document.getElementById('avgWaitingTime').textContent = `${avgWaitingTime.toFixed(2)} units`;
        document.getElementById('avgTurnaroundTime').textContent = `${avgTurnaroundTime.toFixed(2)} units`;
        document.getElementById('totalExecutionTime').textContent = `${currentTime} units`;
        document.getElementById('cpuIdleTime').textContent = `${totalIdleTime} units`;
        
         // Change button to exit
         controlButton.textContent = "Exit";
         controlButton.className = "control-button exit";
         controlButton.disabled = false;
         controlButton.onclick = () => {
             window.close();
         };
    }
    
    function getProcessColor(index) {
        const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', 
                       '#FF9F40', '#8AC24A', '#607D8B', '#E91E63', '#9C27B0'];
        return colors[index % colors.length];
    }
}


// Include similar implementations for other algorithms (SJF, SRTF, Priority, RoundRobin)
// You would move the corresponding functions from your original script.js here

function showError(message) {
    const container = document.getElementById('simulationContainer');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    container.appendChild(errorDiv);
}