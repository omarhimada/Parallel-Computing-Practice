const exams = [
  {
    id: "A",
    title: "Practice Exam A",
    subtitle: "Foundations & thread programming",
    detail: "Parallel models, architecture, threads, scheduling, lifecycle and mutual exclusion.",
    time: 30,
    qs: [{
      t: "Parallel Computing",
      topic: "Foundations",
      q: "Which statement best describes why parallel computing has become increasingly important?",
      o: ["It makes every program automatically run twice as fast.", "It allows software to exploit multi-core hardware to perform work concurrently or faster.", "It removes the need for operating-system scheduling.", "It guarantees that every sequential algorithm can be parallelized."],
      a: 1,
      e: "The slides emphasize that expanding hardware platforms make it important for developers to write software that can exploit multi-core technology. Parallel processing does not mean twice as fast."
    },
    {
      t: "Flynn’s taxonomy",
      topic: "Architecture",
      q: "Which architecture has multiple instruction streams operating on multiple data streams?",
      o: ["SISD", "SIMD", "MISD", "MIMD"],
      a: 3,
      e: "MIMD means Multiple Instruction, Multiple Data: multiple processors execute multiple instruction streams on multiple data streams."
    },
    {
      t: "Programming models",
      topic: "Architecture",
      q: "A group of processors runs the same program, but each processor works on different data. Which model is this?",
      o: ["MPMD", "SPMD", "SISD", "MISD"],
      a: 1,
      e: "SPMD is Single Program, Multiple Data: processors run a copy of the same program and can use different data."
    },
    {
      t: "Memory models",
      topic: "Architecture",
      q: "In a distributed-memory system, what happens when one node changes a value in its local memory?",
      o: ["All nodes immediately see the changed value.", "The operating system broadcasts the change automatically.", "Other nodes do not see the change unless communication transfers the information.", "The value becomes read-only."],
      a: 2,
      e: "Each processor/node has its own memory. A change on one node is not seen by another; communication through a network is required."
    },
    {
      t: "Threads vs processes",
      topic: "Threads",
      q: "Which statement is most consistent with the course presentation’s discussion of thread execution?",
      o: ["The programmer has complete control over when each thread executes.", "The operating system controls the execution/scheduling of threads and processes.", "A thread always runs to completion once started.", "A process cannot contain threads."],
      a: 1,
      e: "The slides explicitly note that the OS controls execution of threads/processes; developers do not have exact control over scheduling."
    },
    {
      t: "Thread lifecycle",
      topic: "Threads",
      q: "The main thread calls `t1.join()` while thread T1 is still running. What happens to the main thread?",
      o: ["It becomes blocked until T1 completes.", "It is detached from the process.", "T1 is terminated immediately.", "Both threads become ready but cannot execute."],
      a: 0,
      e: "The lifecycle example shows the main thread becoming BLOCKED while it waits for T1.join() to complete."
    },
    {
      t: "Thread lifecycle",
      topic: "Threads",
      q: "What is the key distinction illustrated by detaching a thread rather than joining it?",
      o: ["Detach forces the thread to run on another CPU.", "Detach waits for the thread and then returns.", "Detach allows the thread to continue independently rather than making the caller wait for completion.", "Detach automatically protects shared variables."],
      a: 2,
      e: "The slides describe detach as a nonblocking technique: tasks do not wait, unlike join(), which blocks until completion."
    },
    {
      t: "Data races",
      topic: "Mutual exclusion",
      q: "Two threads read the same shared counter value, independently modify their local copies, and both write back. What is the central problem?",
      o: ["The counter is immutable.", "One update can overwrite the other because the read-modify-write sequence interleaves.", "The OS must schedule both threads on the same core.", "The program necessarily deadlocks."],
      a: 1,
      e: "The presentation breaks an update into READ, MODIFY and WRITE. Interleaving these steps can cause a data race and lost update."
    },
    {
      t: "Mutual exclusion",
      topic: "Mutual exclusion",
      q: "What is the purpose of placing a mutex lock around a critical section?",
      o: ["To ensure only one thread at a time enters the protected section.", "To make all threads execute the section simultaneously.", "To permanently reserve a CPU core.", "To convert shared memory into distributed memory."],
      a: 0,
      e: "Mutual exclusion protects the critical section so concurrent threads do not perform conflicting operations on shared state."
    },
    {
      t: "Atomics",
      topic: "Mutual exclusion",
      q: "In the course’s atomic counter example, what is notable about the implementation?",
      o: ["It uses two mutexes for every increment.", "It requires all threads to run sequentially.", "It uses std::atomic to create a shared counter without requiring mutex locks.", "It copies the counter separately for each thread."],
      a: 2,
      e: "The slides describe two threads incrementing a templated atomic Shared_Counter with no mutex locks. The usage of std::atomic prevents the necessity of the three-step read-write-modify operation without operating-system locks through hardware-level synchronization."
    },
    {
      t: "Deadlock",
      topic: "Liveness",
      q: "Two threads each hold one mutex and each waits to acquire the mutex held by the other. What is the result?",
      o: ["Starvation only", "Deadlock", "A barrier", "Successful lock-free execution"],
      a: 1,
      e: "Each thread is blocked waiting for a resource held by the other, so neither can proceed. The slides show both threads blocked and unable to continue."
    },
    {
      t: "Scheduling",
      topic: "Threads",
      q: "Why does a thread waiting for I/O or a timed wait leave the ready queue?",
      o: ["It has completed its execution permanently.", "It is waiting for an event or condition before it can continue.", "It has been converted into a process.", "It has acquired every available mutex."],
      a: 1,
      e: "The scheduling diagrams distinguish ready and I/O queues. A thread waiting for I/O/event completion is not ready to execute."
    }
    ]
  }, {
    id: "B",
    title: "Practice Exam B",
    subtitle: "Synchronization, liveness & performance",
    detail: "Data races, locks, liveness failures, synchronization tools, scaling and performance calculations.",
    time: 30,
    qs: [{
      t: "Critical sections",
      topic: "Mutual exclusion",
      q: "Which part of a shared-counter update most directly needs protection to prevent competing read-modify-write operations?",
      o: ["Only an unrelated delay before the update", "The read/modify/write operation on the shared value", "Only the thread creation statement", "The program’s output formatting after all threads finish"],
      a: 1,
      e: "The slides distinguish putting a lock around excessive 'thinking code' from locking the critical read/write aspect. The shared update must be protected."
    },
    {
      t: "Recursive mutex",
      topic: "Mutual exclusion",
      q: "A thread already holding a regular mutex calls a function that tries to lock that same mutex again. What does the recursive-mutex example illustrate?",
      o: ["A recursive mutex permits the owning thread to lock it again; a regular mutex can deadlock in this scenario.", "A regular mutex always permits recursive acquisition.", "A recursive mutex allows any thread to bypass the lock.", "The mutex is automatically released when a function is called."],
      a: 0,
      e: "The whiteboard-marker example shows nested locking by the same thread: a recursive mutex allows it, whereas a regular mutex can deadlock."
    },
    {
      t: "Try-lock",
      topic: "Mutual exclusion",
      q: "A call to `try_lock` fails because another thread currently owns the mutex. What is the useful behavior highlighted in the slides?",
      o: ["The calling thread must wait indefinitely.", "The mutex is forcibly taken from the owner.", "The caller can continue other work instead of blocking while waiting.", "The program terminates."],
      a: 2,
      e: "The try-lock example allows threads to continue processing other activities when the lock is unavailable."
    },
    {
      t: "Shared mutex",
      topic: "Mutual exclusion",
      q: "For a shared calendar with many readers and occasional writers, why might a shared mutex be useful?",
      o: ["It allows concurrent readers while still coordinating exclusive writes.", "It prevents all readers from accessing the calendar.", "It makes writers and readers modify data simultaneously.", "It eliminates the need for synchronization."],
      a: 0,
      e: "The slides compare a standard mutex with a shared_mutex in a scenario with 10 reader threads and 2 writer threads."
    },
    {
      t: "Abandoned lock",
      topic: "Liveness",
      q: "A thread acquires a mutex and terminates abnormally before releasing it. What issue is demonstrated?",
      o: ["Thread affinity", "Abandoned lock", "Weak scaling", "Collective communication"],
      a: 1,
      e: "The abandoned-lock slides explain that other threads may remain blocked because the lock is still acquired and will never be released."
    },
    {
      t: "Starvation",
      topic: "Liveness",
      q: "Which description best matches thread starvation?",
      o: ["Every thread is permanently blocked waiting on a circular chain of locks.", "A thread repeatedly executes useful work but never terminates.", "A thread is continually denied the resources/CPU time it needs while other threads make progress.", "Two threads repeatedly yield to each other without progress."],
      a: 2,
      e: "Starvation is unfair lack of progress for a particular thread. The course example counts how much cash each thread withdraws as thread count increases."
    },
    {
      t: "Livelock",
      topic: "Liveness",
      q: "How does livelock differ from deadlock?",
      o: ["In livelock, threads remain active/responding but fail to make useful progress; in deadlock, they are blocked.", "Livelock always involves a single thread.", "Deadlock is simply a faster form of livelock.", "There is no distinction."],
      a: 0,
      e: "The course treats deadlock, starvation and livelock as distinct liveness problems. Livelock involves activity without useful progress."
    },
    {
      t: "Monitor",
      topic: "Synchronization",
      q: "According to the presentation, which two capabilities does a monitor provide?",
      o: ["Memory allocation and CPU affinity", "Mutual exclusion for a critical section and the ability to wait for a condition", "MPI broadcast and scatter", "Thread creation and process termination"],
      a: 1,
      e: "The monitor slide lists protection of a critical section with mutual exclusion and the ability for threads to wait until a condition occurs."
    },
    {
      t: "Semaphore",
      topic: "Synchronization",
      q: "The course semaphore demo models 10 phones competing for one phone-charging point. What does the semaphore represent?",
      o: ["A resource limit that controls how many threads can access the charging point concurrently.", "A mechanism to assign each phone its own CPU core.", "A message sent from every phone to every other phone.", "A way to combine all phone threads into one process."],
      a: 0,
      e: "The demo uses a semaphore as an object to represent one available charge point shared among 10 phone threads. The slides note C++20 is required for semaphores."
    },
    {
      t: "Barrier",
      topic: "Synchronization",
      q: "What is the main purpose of the barrier in the course’s race-condition example?",
      o: ["To guarantee that one thread is always faster.", "To control the order/phase of operations by making participating threads wait at a synchronization point.", "To remove all shared variables.", "To replace the operating-system scheduler."],
      a: 1,
      e: "The barrier demo reruns the shared-variable example and uses a barrier to control the order of operations. The slides note C++20 is required for std::barrier."
    },
    {
      t: "Futures",
      topic: "Asynchronous",
      q: "In the future example, what happens when the main thread waits for the asynchronous task’s result?",
      o: ["The main thread transitions to a BLOCKED state until the future is populated.", "The asynchronous thread is detached and destroyed.", "The result is broadcast to all MPI processes.", "The future automatically locks every shared variable."],
      a: 0,
      e: "The slides describe an async thread that returns 42 after some work; the main thread waits and transitions to BLOCKED."
    },
    {
      t: "Performance",
      topic: "Performance",
      q: "A sequential program takes 24 seconds and its parallel version takes 8 seconds. What is the speedup?",
      o: ["0.33", "2", "3", "16"],
      a: 2,
      e: "Speedup = sequential execution time / parallel execution time = 24 / 8 = 3."
    },
    {
      t: "Efficiency",
      topic: "Performance",
      q: "A program achieves speedup 3.0 using 4 processors. What is its parallel efficiency?",
      o: ["25%", "50%", "75%", "133%"],
      a: 2,
      e: "Efficiency = speedup / number of processors = 3 / 4 = 0.75, or 75%."
    }
    ]
  }, {
    id: "C",
    title: "Practice Exam C",
    subtitle: "Parallel design & MPI",
    detail: "Design stages, granularity, mapping, communication patterns, MPI collectives and distributed execution.",
    time: 30,
    qs: [{
      t: "Partitioning",
      topic: "Parallel design",
      q: "What is the primary purpose of partitioning in the parallel design process?",
      o: ["Choose the physical CPU core for each thread.", "Break the problem into smaller, unique pieces of work without yet focusing on hardware.", "Select the network protocol for distributed nodes.", "Measure speedup after implementation."],
      a: 1,
      e: "Partitioning is stage 1. The slides say to decompose the application/algorithm into smaller pieces without considering the number of processors at this stage."
    },
    {
      t: "Decomposition",
      topic: "Parallel design",
      q: "A problem is divided by assigning different portions of an array to workers. Which decomposition style is being used?",
      o: ["Functional decomposition", "Data domain decomposition", "MPMD", "Thread affinity"],
      a: 1,
      e: "Data domain decomposition focuses on the data and divides it into smaller chunks."
    },
    {
      t: "Decomposition",
      topic: "Parallel design",
      q: "A program is divided into separate tasks, each performing a different function. Which approach is this?",
      o: ["Functional decomposition", "Block decomposition", "Cyclic decomposition", "Collective reduction"],
      a: 0,
      e: "Functional decomposition focuses on the computations/functions and divides them into distinct tasks."
    },
    {
      t: "Data partitioning",
      topic: "Parallel design",
      q: "Six data elements are divided into two equal contiguous groups, with each worker receiving three adjacent elements. What is this example closest to?",
      o: ["Cyclic decomposition", "Block decomposition", "Functional decomposition", "Mapping"],
      a: 1,
      e: "The cookie example describes block decomposition: one block receives the top three cookies and another receives the bottom three."
    },
    {
      t: "Communication",
      topic: "Parallel design",
      q: "Which communication pattern is described as one process transmitting information to an adjacent/particular receiver?",
      o: ["Collective communication", "Point-to-point communication", "Broadcast to all processes", "Reduction"],
      a: 1,
      e: "Point-to-point communication is between a sender and receiver."
    },
    {
      t: "Communication",
      topic: "Parallel design",
      q: "Why can a master process communicating individually with a very large number of workers become a bottleneck?",
      o: ["The master has no memory.", "Communication overhead and coordination grow as it handles many participants; a tree-based structure can distribute communication.", "Point-to-point communication always corrupts data.", "MPI cannot send messages to more than two processes."],
      a: 1,
      e: "The slides warn that a master communicating with 10 versus 1,000,000 threads can become a communication bottleneck and discuss tree-based architecture as an alternative."
    },
    {
      t: "Agglomeration",
      topic: "Parallel design",
      q: "What is the purpose of agglomeration in the four-stage design process?",
      o: ["Revisit partitioning and communication to combine work appropriately and improve efficiency/granularity.", "Assign IP addresses to remote nodes.", "Create a new instruction stream for each data item.", "Replace all communication with shared memory."],
      a: 0,
      e: "Agglomeration is stage 3. It revisits decomposition and communication and considers whether the design aligns efficiently with available hardware."
    },
    {
      t: "Granularity",
      topic: "Parallel design",
      q: "Which is a typical disadvantage of fine-grained parallelism in the slides?",
      o: ["High computation-to-communication ratio", "Low communication overhead", "Frequent inter-thread/process communication and resulting overhead", "It can only be used on distributed systems"],
      a: 2,
      e: "Fine-grained parallelism can distribute workload well, but has a low computation-to-communication ratio and frequent communication overhead."
    },
    {
      t: "Granularity",
      topic: "Parallel design",
      q: "A design uses two threads on a four-processor system, with each thread performing a large task. Which trade-off is most characteristic of coarse-grained parallelism?",
      o: ["High communication overhead from many tiny tasks", "Less load balancing and potentially underused hardware", "Guaranteed perfect efficiency", "No computation between communications"],
      a: 1,
      e: "The slides identify reduced communication overhead as an advantage of coarse-grained work, but note that it can have little load balancing and underuse hardware."
    },
    {
      t: "Mapping",
      topic: "Parallel design",
      q: "What is the final stage of the four-stage parallel design process?",
      o: ["Partitioning", "Communication", "Agglomeration", "Mapping"],
      a: 3,
      e: "The four stages are partitioning, communication, agglomeration and mapping. Mapping specifies where and what each task executes."
    },
    {
      t: "Thread affinity",
      topic: "Parallel design",
      q: "What does thread affinity do?",
      o: ["Binds a thread to one or more specific CPU cores.", "Moves a thread to a different process every time it runs.", "Makes every thread share a single instruction stream.", "Guarantees better performance in all cases."],
      a: 0,
      e: "Thread affinity restricts where a thread can execute. The slides list better cache utilization and predictability as potential benefits, but reduced scheduler flexibility and load imbalance as risks."
    },
    {
      t: "MPI broadcast",
      topic: "MPI",
      q: "In the course’s MPI_Bcast example, which process creates the array and broadcasts it to the other processes?",
      o: ["The process with rank 0 (the master)", "The process with the highest rank only", "Every worker independently", "The process with rank 1 only"],
      a: 0,
      e: "The broadcast demo states that rank 0 creates an array of five integers and broadcasts it; each process waits for and receives the broadcast."
    },
    {
      t: "MPI scatter/gather",
      topic: "MPI",
      q: "Four MPI processes are used: one master and three workers. The master scatters 12 data items evenly. How many items does each process receive in the described example?",
      o: ["2", "3", "4", "12"],
      a: 1,
      e: "The slide says MPI_Scatter divides the 12-item array into 3 items for each process."
    },
    {
      t: "MPI collectives",
      topic: "MPI",
      q: "Which collective operation gathers data from processes back into the master process?",
      o: ["MPI_Bcast", "MPI_Scatter", "MPI_Gather", "MPI_Comm_group"],
      a: 2,
      e: "The gather example collects all worker data in the master process. Scatter distributes data outward; gather collects it back."
    },
    {
      t: "MPI reduction",
      topic: "MPI",
      q: "In the reduction example, what does each process do before the master performs the final reduction?",
      o: ["Reduces its assigned data to a single result and returns it to the master.", "Broadcasts its entire input array to every process.", "Creates a separate MPI communicator for every element.", "Waits for a future to return 42."],
      a: 0,
      e: "The slide describes scatter, a local reduction to one result per process, and a final summation reduction at the master."
    },
    {
      t: "MPI scan",
      topic: "MPI",
      q: "In the described MPI_Scan example, what does each process include in its summation?",
      o: ["Only values from processes with higher ranks", "Its own value and values from processes with lower ranks", "Every value twice", "Only the master process’s value"],
      a: 1,
      e: "The slide says each process performs a summation based on its value and all results from threads/processes with lower ranks."
    },
    {
      t: "Distributed MPI",
      topic: "MPI",
      q: "What additional communication component is involved when MPI processes run across two separate VMs/nodes?",
      o: ["SSH, because PC-to-PC communication is now involved in addition to inter-process communication.", "A shared mutex that spans both machines.", "A common local-memory address space.", "A GPU-only transport layer."],
      a: 0,
      e: "The distributed MPI slides explain that SSH is involved because communication now occurs both between processes and between PCs."
    }
    ]
  }
];

let active = null, index = 0, answers = [], checked = [], seconds = 1800, timerId = null, submitted = false;

const $ = id => document.getElementById(id);

function renderCards() {
  $('examCards').innerHTML = exams.map(e => `<article class="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col">
      <div class="flex justify-between items-center"><span class="text-xs font-bold text-mint-700 bg-mint-50 px-2.5 py-1 rounded-full">VARIATION ${e.id}</span><span class="text-xs text-slate-400">${e.qs.length} questions</span></div>
      <h2 class="font-bold text-lg text-slate-900 mt-4">${e.title}</h2><p class="text-sm text-mint-700 font-medium mt-1">${e.subtitle}</p><p class="text-sm text-slate-500 leading-relaxed mt-3 flex-1">${e.detail}</p>
      <div class="flex items-center justify-between mt-5 pt-4 border-t border-slate-100"><span class="text-xs text-slate-400">${e.time} min suggested</span><button data-exam="${e.id}" class="start rounded-lg bg-mint-600 text-white text-sm font-semibold px-4 py-2 hover:bg-mint-700">Start exam →</button></div>
     </article>`).join('');
  document.querySelectorAll('.start').forEach(b => b.addEventListener('click', () => startExam(b.dataset.exam)));
}

function startExam(id) {
  active = exams.find(e => e.id === id); index = 0; answers = Array(active.qs.length).fill(null); checked = Array(active.qs.length).fill(false); seconds = active.time * 60; submitted = false;
  $('home').classList.add('hidden'); $('results').classList.add('hidden'); $('exam').classList.remove('hidden');
  $('examName').textContent = active.title; renderQuestion(); clearInterval(timerId); timerId = setInterval(() => { seconds--; updateTimer(); if (seconds <= 0) submitExam(true) }, 1000); updateTimer(); window.scrollTo(0, 0);
}

function updateTimer() { $('timer').textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'); if (seconds < 300) $('timer').classList.add('text-red-600', 'border-red-200'); else $('timer').classList.remove('text-red-600', 'border-red-200'); }

function renderQuestion() {
  const q = active.qs[index];

  $('questionCount').textContent = `Question ${index + 1} of ${active.qs.length}`;
  $('answeredCount').textContent = `${answers.filter(x => x !== null).length} answered`;
  $('progress').style.width = ((index + 1) / active.qs.length * 100) + '%';

  $('topicTag').textContent = q.topic;
  $('questionText').textContent = q.q;
  $('questionCode').classList.add('hidden');

  $('options').innerHTML = q.o.map((o, i) => `<button class="option text-left rounded-xl border border-slate-200 p-4 flex gap-3 items-start ${answers[index] === i ? 'selected' : ''}" data-option="${i}"><span class="shrink-0 w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-xs font-bold grid place-items-center">${String.fromCharCode(65 + i)}</span><span class="text-sm text-slate-700 leading-relaxed">${o}</span></button>`).join('');
  document.querySelectorAll('[data-option]').forEach(b => b.addEventListener('click', () => { if (submitted) return; answers[index] = Number(b.dataset.option); checked[index] = false; renderQuestion() }));
  $('feedback').classList.add('hidden'); if (checked[index]) showFeedback();
  $('prev').disabled = index === 0; $('prev').classList.toggle('opacity-40', index === 0);
  $('next').textContent = index === active.qs.length - 1 ? 'Finish review →' : 'Next question →';
  $('navigator').innerHTML = active.qs.map((q, i) => `<button data-nav="${i}" class="h-10 rounded-lg text-sm font-semibold border ${i === index ? 'bg-amber-50 border-amber-400 text-amber-800' : answers[i] !== null ? 'bg-mint-50 border-mint-300 text-mint-700' : 'bg-slate-50 border-slate-200 text-slate-500'}">${i + 1}</button>`).join('');
  document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => { index = Number(b.dataset.nav); renderQuestion() }));
}

function showFeedback() {
  const q = active.qs[index], ok = answers[index] === q.a, box = $('feedback'); box.classList.remove('hidden'); box.className = 'mt-5 rounded-xl p-4 text-sm leading-relaxed ' + (ok ? 'bg-mint-50 border border-mint-200 text-mint-900' : 'bg-rose-50 border border-rose-200 text-rose-900');
  box.innerHTML = `<div class="font-bold mb-1">${ok ? 'Correct' : 'Not quite'} · Correct answer: ${String.fromCharCode(65 + q.a)}</div><div>${q.e}</div>`;
}

$('check').addEventListener('click', () => { if (answers[index] === null) { $('feedback').classList.remove('hidden'); $('feedback').className = 'mt-5 rounded-xl p-4 text-sm bg-amber-50 border border-amber-200 text-amber-900'; $('feedback').textContent = 'Choose an answer before checking.'; return; } checked[index] = true; showFeedback() });
$('prev').addEventListener('click', () => { if (index > 0) { index--; renderQuestion() } });
$('next').addEventListener('click', () => { if (index < active.qs.length - 1) { index++; renderQuestion() } else submitExam(false) });
$('submit').addEventListener('click', () => { const unanswered = answers.filter(a => a === null).length; if (unanswered && !confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return; submitExam(false) });

function submitExam(auto) {
  if (submitted) return; submitted = true; clearInterval(timerId); const correct = active.qs.reduce((n, q, i) => n + (answers[i] === q.a ? 1 : 0), 0), pct = Math.round(correct / active.qs.length * 100);
  $('exam').classList.add('hidden'); $('results').classList.remove('hidden'); $('resultTitle').textContent = active.title + ' · Results'; $('resultSub').textContent = auto ? 'Time expired; your attempt was submitted.' : 'Your attempt has been submitted.'; $('score').textContent = pct + '%'; $('scoreCount').textContent = `${correct} / ${active.qs.length} correct`; $('scoreBar').style.width = pct + '%';
  $('reviewList').innerHTML = active.qs.map((q, i) => {
    let ok = answers[i] === q.a; return `<article class="rounded-xl border ${ok ? 'border-mint-200' : 'border-rose-200'} bg-white p-5">
      <div class="flex flex-wrap justify-between gap-2"><span class="text-xs font-semibold text-slate-400">QUESTION ${i + 1} · ${q.topic}</span><span class="text-xs font-bold ${ok ? 'text-mint-700' : 'text-rose-700'}">${ok ? 'Correct' : 'Incorrect'}</span></div>
      <h4 class="font-semibold text-slate-900 mt-2">${q.q}</h4>
      <p class="text-sm text-slate-600 mt-3"><span class="font-semibold">Your answer:</span> ${answers[i] === null ? 'Not answered' : String.fromCharCode(65 + answers[i]) + '. ' + q.o[answers[i]]}</p>
      <p class="text-sm text-mint-800 mt-1"><span class="font-semibold">Correct answer:</span> ${String.fromCharCode(65 + q.a)}. ${q.o[q.a]}</p>
      <p class="text-sm text-slate-500 mt-3 leading-relaxed">${q.e}</p>
     </article>`}).join(''); window.scrollTo(0, 0);
}

$('backHome').addEventListener('click', () => { clearInterval(timerId); $('exam').classList.add('hidden'); $('home').classList.remove('hidden'); window.scrollTo(0, 0) });
$('chooseAnother').addEventListener('click', () => { $('results').classList.add('hidden'); $('home').classList.remove('hidden'); window.scrollTo(0, 0) });
$('retry').addEventListener('click', () => startExam(active.id));

renderCards();