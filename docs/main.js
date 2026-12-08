const exams = [
  {
    id: "A",
    title: "Practice Quiz A",
    subtitle: "Foundations & thread programming",
    detail: "Parallel models, architecture, threads, scheduling, lifecycle and mutual exclusion.",
    time: 30,
    qs: [{
      t: "Parallel Computing",
      topic: "Foundations",
      q: "Which statement best describes why parallel computing has become increasingly important?",
      o: ["It makes every program automatically run twice as fast.", "It allows software to exploit multi-core hardware to perform work concurrently or faster.", "It removes the need for operating-system scheduling.", "It guarantees that every sequential algorithm can be parallelized."],
      a: 1,
      e: "Expanding hardware platforms makes it important for developers to write software that can exploit multi-core technology. Parallel processing does not mean twice as fast."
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
      q: "Which statement is most consistent in the discussion of thread execution?",
      o: ["The programmer has complete control over when each thread executes.", "The operating system controls the execution/scheduling of threads and processes.", "A thread always runs to completion once started.", "A process cannot contain threads."],
      a: 1,
      e: "Note that the OS controls execution of threads/processes; developers do not have exact control over scheduling."
    },
    {
      t: "Thread lifecycle",
      topic: "Threads",
      q: "The main thread calls 't1.join()' while thread T1 is still running. What happens to the main thread?",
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
      e: "'detach' is a nonblocking technique: tasks do not wait, unlike join(), which blocks until completion."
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
      q: "What is notable about the implementation of an atomic counter?",
      o: ["It uses two mutexes for every increment.", "It requires all threads to run sequentially.", "It uses std::atomic to create a shared counter without requiring mutex locks.", "It copies the counter separately for each thread."],
      a: 2,
      e: "Two threads can increment a templated atomic counter without mutex locks. The usage of std::atomic prevents the necessity of the three-step read-write-modify operation without operating-system locks through hardware-level synchronization."
    },
    {
      t: "Deadlock",
      topic: "Liveness",
      q: "Two threads each hold one mutex and each waits to acquire the mutex held by the other. What is the result?",
      o: ["Starvation only", "Deadlock", "A barrier", "Successful lock-free execution"],
      a: 1,
      e: "Each thread is blocked waiting for a resource held by the other, so neither can proceed."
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
    title: "Practice Quiz B",
    subtitle: "Synchronization, liveness & performance",
    detail: "Data races, locks, liveness failures, synchronization tools, scaling and performance calculations.",
    time: 30,
    qs: [{
      t: "Critical sections",
      topic: "Mutual exclusion",
      q: "Two threads are incrementing the same shared counter. Without synchronization, their operations may overlap, causing one thread's update to overwrite the other's. Which approach correctly prevents this race condition?",
      o: [
        "Place a mutex around the entire read-modify-write operation (reading the counter, incrementing it, and writing the result back).",
        "Place a mutex only around the final assignment to the counter.",
        "Create a separate counter for each thread and allow both threads to modify the shared counter independently.",
        "Add a delay between reading and writing the counter to give the other thread time to finish."
      ],
      a: 0,
      e: "The read-modify-write operation must be protected as a single critical section. A mutex ensures that only one thread at a time can execute this sequence, preventing concurrent updates from overwriting one another."
    },
    {
      t: "Recursive mutex",
      topic: "Mutual exclusion",
      q: "A banking application has a function that locks a customer's account mutex before updating their balance. During the update, it calls another function that also attempts to lock the same mutex. The second lock attempt is made by the same thread. Which statement correctly describes what happens?",
      o: [
        "A recursive mutex allows the same thread to acquire the lock again, whereas a regular mutex can cause the thread to deadlock waiting for itself.",
        "Both regular and recursive mutexes automatically allow the same thread to acquire the lock multiple times.",
        "A recursive mutex allows other threads to access the protected account while the original thread holds the lock.",
        "A regular mutex automatically releases its lock when execution enters a nested function."
      ],
      a: 0,
      e: "A recursive mutex allows the thread that already owns it to acquire it again without blocking itself. A regular mutex does not permit this recursive acquisition, potentially causing deadlock. Each successful acquisition of a recursive mutex must still be matched by a corresponding unlock."
    },
    {
      t: "Try-lock",
      topic: "Mutual exclusion",
      q: "A server application has several worker threads processing incoming requests. One thread needs to access a shared job queue, but another thread currently holds its mutex. Rather than blocking and waiting for the mutex to become available, the thread should continue processing other tasks and try again later. Which approach would best accomplish this?",
      o: [
        "Use `lock()` so the thread waits until the mutex becomes available before continuing.",
        "Use `try_lock()` to attempt to acquire the mutex without blocking, allowing the thread to perform other work if the attempt fails.",
        "Use `unlock()` to release the mutex currently owned by the other thread.",
        "Remove the mutex so multiple threads can modify the shared queue simultaneously."
      ],
      a: 1,
      e: "`try_lock()` attempts to acquire the mutex but does not block if another thread already owns it. If the attempt fails, the thread can continue performing other work rather than waiting. It can attempt to acquire the mutex again later."
    },
    {
      t: "Shared mutex",
      topic: "Mutual exclusion",
      q: "For a shared calendar with many readers and occasional writers, why might a 'shared' mutex be useful?",
      o: ["It allows concurrent readers while still coordinating exclusive writes.", "It prevents all readers from accessing the calendar.", "It makes writers and readers modify data simultaneously.", "It eliminates the need for synchronization."],
      a: 0,
      e: "Compare a standard mutex with a shared_mutex in a scenario with 10 reader threads and 2 writer threads."
    },
    {
      t: "Abandoned lock",
      topic: "Liveness",
      q: "A thread acquires a mutex and terminates abnormally before releasing it. What issue is demonstrated?",
      o: ["Thread affinity", "Abandoned lock", "Weak scaling", "Collective communication"],
      a: 1,
      e: "Other threads may remain blocked because the lock is still acquired and will never be released. This is an 'abandoned lock'."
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
      q: "A ticket-booking application maintains a shared list of available seats. Multiple threads may attempt to reserve seats, but a booking thread must wait when no seats are available. The application must also prevent multiple threads from modifying the shared list simultaneously. Which synchronization mechanism provides both capabilities?",
      o: [
        "A semaphore that assigns each thread its own private copy of the seat list.",
        "A monitor that provides mutual exclusion when accessing the shared list and allows threads to wait until a required condition is satisfied.",
        "A barrier that forces all threads to execute the booking operation simultaneously.",
        "A mutex that automatically detects when seats become available and wakes every waiting thread."
      ],
      a: 1,
      e: "A monitor provides two important capabilities: mutual exclusion to protect a critical section and condition synchronization, allowing threads to wait until a particular condition occurs. In this scenario, mutual exclusion protects the shared seat list, while condition waiting allows booking threads to wait until seats become available."
    },
    {
      t: "Semaphore",
      topic: "Synchronization",
      q: "A computer lab has 10 phones sharing a single charging station. Each phone is represented by a separate thread, and only one phone can use the charging station at a time. The program uses a semaphore initialized to 1 to coordinate access. What happens when a phone thread acquires the semaphore?",
      o: [
        "The semaphore allows all 10 phone threads to access the charging station concurrently.",
        "The semaphore decreases its available count, preventing another phone thread from acquiring access until the resource is released.",
        "The semaphore assigns the phone thread a dedicated CPU core for the duration of charging.",
        "The semaphore combines all phone threads into a single process to prevent contention."
      ],
      a: 1,
      e: "A semaphore maintains a count representing the number of available resource instances. Since it is initialized to 1, only one phone thread can acquire access at a time. When that thread releases the semaphore, another waiting thread can acquire the resource. The course presentation notes that C++20 is required for the standard C++ semaphore implementation."
    },
    {
      t: "Barrier",
      topic: "Synchronization",
      q: "A parallel image-processing application divides an image among four threads. Each thread processes a different section, but all four sections must be completed before the application begins combining them into the final image. Which synchronization mechanism is most appropriate?",
      o: [
        "A mutex that allows only one thread to process an image section at a time.",
        "A barrier that makes participating threads wait until all have reached the synchronization point before proceeding.",
        "A semaphore that permanently assigns each thread its own section of memory.",
        "A future that automatically combines the four image sections when processing begins."
      ],
      a: 1,
      e: "A barrier coordinates participating threads at a synchronization point. Threads that arrive early must wait until all required participants have reached the barrier before any can continue. This ensures that the image sections are ready before the combining phase begins. C++20 provides std::barrier."
    },
    {
      t: "Futures",
      topic: "Asynchronous",
      q: "A desktop application starts a time-consuming calculation asynchronously so that its main thread can continue handling user input. Eventually, the application needs the calculation's return value before displaying the result. What happens when the main thread waits on the future for that value?",
      o: [
        "The main thread blocks until the asynchronous operation makes its result available.",
        "The asynchronous operation is immediately terminated, and its partial result is returned.",
        "The future automatically distributes the result to every thread in the application.",
        "The main thread continues using the future's result without waiting for the calculation to finish."
      ],
      a: 0,
      e: "A future provides access to a result that may not yet be available. When the main thread waits for that result, it can enter a blocked state until the asynchronous operation completes and makes the value available."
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
    title: "Practice Quiz C",
    subtitle: "Parallel design & MPI",
    detail: "Design stages, granularity, mapping, communication patterns, MPI collectives and distributed execution.",
    time: 30,
    qs: [{
      t: "Partitioning",
      topic: "Parallel design",
      q: "What is the primary purpose of partitioning in the parallel design process?",
      o: ["Choose the physical CPU core for each thread.", "Break the problem into smaller, unique pieces of work without yet focusing on hardware.", "Select the network protocol for distributed nodes.", "Measure speedup after implementation."],
      a: 1,
      e: "Partitioning is stage 1. Decompose the application/algorithm into smaller pieces without considering the number of processors at this stage."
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
      q: "Ten data elements are divided into two equal contiguous groups, with each worker receiving five adjacent elements. What is this example closest to?",
      o: ["Cyclic decomposition", "Block decomposition", "Functional decomposition", "Mapping"],
      a: 1,
      e: "Recall the cookie example: one block receives the top five cookies and another receives the bottom five."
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
      e: "A master communicating with 10 versus 1,000,000 threads can become a communication bottleneck. A tree-based architecture is an alternative."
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
      q: "Which is a typical disadvantage of fine-grained parallelism?",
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
      e: "Reduced communication overhead is an advantage of coarse-grained work, but it can have little load balancing and underuse hardware."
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
      e: "Thread affinity restricts where a thread can execute. Better cache utilization and predictability are potential benefits, but reduced scheduler flexibility and load imbalance are risks."
    },
    {
      t: "MPI broadcast",
      topic: "MPI",
      q: "A distributed application has eight MPI processes that must all use the same configuration array. Rather than having every process independently load the configuration, the application assigns one process to distribute the array to all participants. Which process is responsible for supplying the original data in an MPI broadcast?",
      o: [
        "The process designated as the broadcast root, which is typically rank 0.",
        "The process with the highest rank, regardless of which process is designated as the root.",
        "Every process, because each must independently create an identical copy of the array.",
        "The process with rank 1, because MPI broadcasts always originate from the first worker."
      ],
      a: 0,
      e: "An MPI broadcast distributes data from one designated root process to all processes in the communicator. The root supplies the original data, while the other processes receive it. Rank 0 is commonly selected as the root, although another rank can be specified."
    },
    {
      t: "MPI scatter/gather",
      topic: "MPI",
      q: "A distributed data-processing application uses four MPI processes to analyze an array containing 12 equally sized data elements. The root process distributes the elements evenly among all four processes, including itself. How many elements does each process receive?",
      o: [
        "2 elements",
        "3 elements",
        "4 elements",
        "12 elements"
      ],
      a: 1,
      e: "MPI_Scatter distributes data from the root process across all processes in the communicator. With 12 elements distributed evenly among four processes, each receives 3 elements. The root process is also included in the distribution."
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
      q: "A distributed application needs to calculate the total sales across several regions. Each MPI process receives data for a different region and independently calculates its regional sales total. The application must then combine these regional totals into one final result. Which approach correctly describes this operation?",
      o: [
        "Each process calculates a local result, and an MPI reduction combines those results into a single value at the designated root process.",
        "Each process broadcasts its entire original dataset to every other process, which independently calculates the final total.",
        "The root process gathers all original datasets and requires every worker to repeat the entire calculation.",
        "Each process creates a separate communicator and calculates its own unrelated final total."
      ],
      a: 0,
      e: "A reduction combines values contributed by multiple processes using an operation such as summation. Each process first calculates its local result, and the reduction operation combines those results. With MPI_Reduce, the final result is delivered to the designated root process."
    },
    {
      t: "MPI scan",
      topic: "MPI",
      q: "A distributed application assigns each MPI process a numerical value and needs to calculate cumulative totals across processes in rank order. For example, process 2 should receive the sum of the values belonging to processes 0, 1, and 2. Which operation provides this behavior?",
      o: [
        "MPI_Bcast, because it distributes the value from the root process to every participant.",
        "MPI_Scatter, because it divides the cumulative total among the participating processes.",
        "MPI_Scan, because each process receives the reduction of values from its own rank and all lower-ranked processes.",
        "MPI_Gather, because it combines all process values into a single result available only at the root."
      ],
      a: 2,
      e: "MPI_Scan performs an inclusive prefix reduction. Each process receives the result of applying the reduction operation to its own contribution and those of all lower-ranked processes. With summation, process 0 receives its own value, process 1 receives the sum of processes 0 and 1, and so on."
    },
    {
      t: "Distributed MPI",
      topic: "MPI",
      q: "What additional communication component is involved when MPI processes run across two separate VMs/nodes?",
      o: ["SSH, because PC-to-PC communication is now involved in addition to inter-process communication.", "A shared mutex that spans both machines.", "A common local-memory address space.", "A GPU-only transport layer."],
      a: 0,
      e: "SSH is involved because communication now occurs both between processes and between PCs."
    }
    ]
  }
];

let active = null, index = 0, answers = [], checked = [], seconds = 1800, timerId = null, submitted = false;

const $ = id => document.getElementById(id);

let soundEnabled = true;
let audioContext = null;

function playSfx(type = 'click') {
  if (!soundEnabled) return;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  const sounds = {
    click: [
      { freq: 650, duration: 0.055, delay: 0 }
    ],

    select: [
      { freq: 520, duration: 0.07, delay: 0 },
      { freq: 720, duration: 0.08, delay: 0.045 }
    ],

    correct: [
      { freq: 523, duration: 0.12, delay: 0 },
      { freq: 659, duration: 0.12, delay: 0.10 },
      { freq: 784, duration: 0.20, delay: 0.20 }
    ],

    incorrect: [
      { freq: 280, duration: 0.13, delay: 0 },
      { freq: 220, duration: 0.20, delay: 0.12 }
    ],

    start: [
      { freq: 440, duration: 0.10, delay: 0 },
      { freq: 587, duration: 0.10, delay: 0.09 },
      { freq: 784, duration: 0.18, delay: 0.18 }
    ],

    finish: [
      { freq: 523, duration: 0.12, delay: 0 },
      { freq: 659, duration: 0.12, delay: 0.12 },
      { freq: 784, duration: 0.12, delay: 0.24 },
      { freq: 1046, duration: 0.35, delay: 0.36 }
    ],

    tick: [
      { freq: 850, duration: 0.035, delay: 0 }
    ]
  };

  const notes = sounds[type] || sounds.click;

  notes.forEach(note => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const startTime = audioContext.currentTime + note.delay;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(
      note.freq,
      startTime
    );

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(
      0.10,
      startTime + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + note.duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + note.duration + 0.02);
  });
}

$('soundToggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  $('soundIcon').textContent = soundEnabled ? '🔊' : '🔇';
  $('soundLabel').textContent = soundEnabled ? 'Sound On' : 'Sound Off';
  $('soundToggle').setAttribute('aria-pressed', String(soundEnabled));
  if (soundEnabled) {
    playSfx('click');
  }
});

document.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  // The answer-checking button has specialized sounds.
  if (button.id === 'check') return;
  playSfx('click');
});

function renderCards() {
  $('examCards').innerHTML = exams.map(e => `<article class="quiz-card rounded-2xl border border-slate-200 bg-white p-5 flex flex-col">
      <div class="flex justify-between items-center"><span class="text-xs font-bold text-mint-700 bg-mint-50 px-2.5 py-1 rounded-full">VARIATION ${e.id}</span><span class="text-xs text-slate-400">${e.qs.length} questions</span></div>
      <h2 class="font-bold text-lg text-slate-900 mt-4">${e.title}</h2><p class="text-sm text-mint-700 font-medium mt-1">${e.subtitle}</p><p class="text-sm text-slate-500 leading-relaxed mt-3 flex-1">${e.detail}</p>
      <div class="flex items-center justify-between mt-5 pt-4 border-t border-slate-100"><span class="text-xs text-slate-400">${e.time} min suggested</span><button data-exam="${e.id}" class="start rounded-lg bg-mint-600 text-white text-sm font-semibold px-4 py-2 hover:bg-mint-700">Start →</button></div>
     </article>`).join('');
  document.querySelectorAll('.start').forEach(b => b.addEventListener('click', () => startExam(b.dataset.exam)));
}

function startExam(id) {
  active = exams.find(e => e.id === id);
  index = 0;
  answers = Array(active.qs.length).fill(null);
  checked = Array(active.qs.length).fill(false);
  seconds = active.time * 60;
  submitted = false;
  playSfx('start');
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
  document.querySelectorAll('[data-option]').forEach(b => b.addEventListener('click', () => {
    if (submitted) return;
    answers[index] = Number(b.dataset.option);
    checked[index] = false;
    playSfx('select');
    renderQuestion()
  }));
  $('feedback').classList.add('hidden'); if (checked[index]) showFeedback();
  $('prev').disabled = index === 0; $('prev').classList.toggle('opacity-40', index === 0);
  $('next').textContent = index === active.qs.length - 1 ? 'Finish review →' : 'Next question →';
  $('navigator').innerHTML = active.qs.map((q, i) => `<button data-nav="${i}" class="h-10 rounded-lg text-sm font-semibold border ${i === index ? 'bg-amber-50 border-amber-400 text-amber-800' : answers[i] !== null ? 'bg-mint-50 border-mint-300 text-mint-700' : 'bg-slate-50 border-slate-200 text-slate-500'}">${i + 1}</button>`).join('');
  document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => {
    index = Number(b.dataset.nav);
    renderQuestion()
  }));
}

function showFeedback() {
  const q = active.qs[index], ok = answers[index] === q.a, box = $('feedback'); box.classList.remove('hidden'); box.className = 'mt-5 rounded-xl p-4 text-sm leading-relaxed ' + (ok ? 'bg-mint-50 border border-mint-200 text-mint-900' : 'bg-rose-50 border border-rose-200 text-rose-900');
  box.innerHTML = `<div class="font-bold mb-1">${ok ? 'Correct' : 'Not quite'} · Correct answer: ${String.fromCharCode(65 + q.a)}</div><div>${q.e}</div>`;
}

$('check').addEventListener('click', () => {
  if (answers[index] === null) {
    $('feedback').classList.remove('hidden');
    $('feedback').className = 'mt-5 rounded-xl p-4 text-sm bg-amber-50 border border-amber-200 text-amber-900';
    $('feedback').textContent = 'Choose an answer before checking.';
    playSfx('incorrect');
    return;
  }
  checked[index] = true;
  const correct = answers[index] === active.qs[index].a;
  playSfx(correct ? 'correct' : 'incorrect');
  showFeedback();
  const options = document.querySelectorAll('[data-option]');
  options.forEach((option, i) => {
    if (i === active.qs[index].a) {
      option.classList.add('correct');
    }

    if (i === answers[index] && !correct) {
      option.classList.add('wrong');
    }
  });
});
$('prev').addEventListener('click', () => { if (index > 0) { index--; renderQuestion() } });
$('next').addEventListener('click', () => { if (index < active.qs.length - 1) { index++; renderQuestion() } else submitExam(false) });
$('submit').addEventListener('click', () => { const unanswered = answers.filter(a => a === null).length; if (unanswered && !confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return; submitExam(false) });

function submitExam(auto) {
  if (submitted) return;
  submitted = true;
  playSfx('finish');
  clearInterval(timerId);
  const correct = active.qs.reduce((n, q, i) => n + (answers[i] === q.a ? 1 : 0), 0),
  pct = Math.round(correct / active.qs.length * 100);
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