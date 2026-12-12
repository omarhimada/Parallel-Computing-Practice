export const visualModules = [
  {
    id: "arch-memory",
    shortTitle: "1. Flynn & Memory",
    category: "Architecture & Memory",
    variants: [
      {
        id: "simd-vs-mimd",
        label: "SIMD vs MIMD Execution",
        filename: "simd_mimd_pipeline.cpp",
        standard: "C++17 <execution>",
        vizBadge: "FLYNN'S TAXONOMY · 3D PIPELINE",
        vizTitle: "SIMD Vector Lanes vs. MIMD Independent Cores",
        legend: [
          { color: "#38bdf8", label: "Instruction Stream" },
          { color: "#20b486", label: "Active ALU / Core" },
          { color: "#f59e0b", label: "Data Element" }
        ],
        code: `#include <algorithm>
#include <execution>
#include <vector>

void apply_gain_simd(std::vector<float>& samples, float gain) {
    // SIMD: Single instruction broadcast across 4 vector lanes
    std::transform(std::execution::unseq,
                   samples.begin(), samples.end(), samples.begin(),
                   [gain](float s) { return s * gain; });
}

void process_mimd_pipelines(std::vector<float>& audio, std::vector<int>& telemetry) {
    // MIMD: Distinct instruction streams on independent data streams
    // Core 0 runs FIR filter while Core 1 compresses packet headers
}`,
        steps: [
          {
            line: 5,
            explanation: "SIMD setup: 4 contiguous float samples are loaded into a 128-bit vector register (XMM0) across 4 parallel ALU lanes.",
            metrics: "Streams: 1 Inst · 4 Data | Speedup: ~4.0x",
            scene: {
              mode: "architecture",
              archType: "SIMD",
              activeCores: [0, 1, 2, 3],
              instructionLabel: "MULPS xmm0, gain",
              dataValues: ["1.2f", "0.8f", "2.5f", "1.0f"],
              packetProgress: 0.25
            }
          },
          {
            line: 9,
            explanation: "Lockstep execution: Every SIMD lane executes the exact same floating-point multiply instruction simultaneously on its own data element.",
            metrics: "Streams: 1 Inst · 4 Data | ALU Util: 100%",
            scene: {
              mode: "architecture",
              archType: "SIMD",
              activeCores: [0, 1, 2, 3],
              instructionLabel: "MULPS (LOCKSTEP)",
              dataValues: ["2.4f", "1.6f", "5.0f", "2.0f"],
              packetProgress: 0.75
            }
          },
          {
            line: 12,
            explanation: "MIMD contrast: Core 0 and Core 1 fetch completely different instructions from separate program counters on independent data buffers.",
            metrics: "Streams: 2 Inst · 2 Data | Async Execution",
            scene: {
              mode: "architecture",
              archType: "MIMD",
              activeCores: [0, 2],
              instructionLabel: "Core 0: FIR() | Core 2: ZIP()",
              dataValues: ["Audio[0..N]", "—", "NetPkt[0..M]", "—"],
              packetProgress: 0.6
            }
          }
        ]
      },
      {
        id: "shared-vs-dist",
        label: "Shared vs Distributed Memory",
        filename: "memory_topologies.cpp",
        standard: "C++20",
        vizBadge: "MEMORY TOPOLOGY · 3D INTERCONNECT",
        vizTitle: "UMA Shared Bus vs. Distributed Private Address Spaces",
        legend: [
          { color: "#20b486", label: "CPU Core" },
          { color: "#818cf8", label: "Memory Bank" },
          { color: "#fb7185", label: "Network Message" }
        ],
        code: `struct SharedAddressSpace {
    int global_matrix[1024]; // Visible to all cores via memory bus
};

struct DistributedNode {
    int node_id;
    int local_slice[256];    // Private RAM: remote nodes cannot dereference
    void send_halo_exchange(int dest_node, int boundary_val);
};`,
        steps: [
          {
            line: 2,
            explanation: "Shared Memory: All 4 CPU cores read and write directly to a single unified physical address space over a shared interconnect.",
            metrics: "Topology: Shared UMA | Visibility: Immediate",
            scene: {
              mode: "memory",
              topology: "SHARED",
              activeNodes: [0, 1, 2, 3],
              messageActive: false,
              statusText: "Unified RAM: global_matrix[i] visible to all"
            }
          },
          {
            line: 7,
            explanation: "Distributed Memory: Each node owns private RAM. Modifying local_slice[0] on Node 0 is invisible to Node 2.",
            metrics: "Topology: Distributed | Visibility: Private Local",
            scene: {
              mode: "memory",
              topology: "DISTRIBUTED",
              activeNodes: [0],
              messageActive: false,
              statusText: "Node 0 updated local_slice[0] (Node 2 stale)"
            }
          },
          {
            line: 8,
            explanation: "Explicit Network Transfer: Node 0 serializes boundary_val into a packet over the network fabric so Node 2 updates its ghost cell.",
            metrics: "Topology: Distributed | Halo Exchange Active",
            scene: {
              mode: "memory",
              topology: "DISTRIBUTED",
              activeNodes: [0, 2],
              messageActive: true,
              statusText: "Packet(boundary_val) -> Node 0 to Node 2"
            }
          }
        ]
      }
    ]
  },
  {
    id: "thread-lifecycle",
    shortTitle: "2. Thread Lifecycle",
    category: "Threads & Scheduling",
    variants: [
      {
        id: "join-detach-queues",
        label: "join(), detach() & OS Queues",
        filename: "lifecycle_queues.cpp",
        standard: "C++20",
        vizBadge: "OS SCHEDULER · 3D STATE PIPELINE",
        vizTitle: "Thread Queues: Ready, Running, Blocked (join/I/O) & Detached",
        legend: [
          { color: "#20b486", label: "RUNNING (CPU Core)" },
          { color: "#38bdf8", label: "READY Queue" },
          { color: "#f59e0b", label: "BLOCKED / I/O Wait" },
          { color: "#94a3b8", label: "TERMINATED" }
        ],
        code: `#include <chrono>
#include <thread>

void io_logger() {
    std::this_thread::sleep_for(std::chrono::milliseconds(50)); // Enters Wait Queue
}

void compute_mesh() {
    // Runs on CPU core until completion
}

int main() {
    std::thread logger(io_logger);
    logger.detach();              // Non-blocking: runs independently

    std::thread worker(compute_mesh);
    worker.join();                // Main thread enters BLOCKED until worker finishes
}`,
        steps: [
          {
            line: 13,
            explanation: "OS creates thread 'logger' and places it in the READY queue; scheduler dispatches it onto CPU Core 1.",
            metrics: "Main: RUNNING | Logger: READY->RUNNING",
            scene: {
              mode: "lifecycle",
              threads: [
                { name: "main", state: "RUNNING", core: 0 },
                { name: "logger", state: "READY", core: -1 },
                { name: "worker", state: "NEW", core: -1 }
              ]
            }
          },
          {
            line: 14,
            explanation: "logger.detach() severs ownership: main does NOT block, while logger enters sleep_for() and moves to the I/O WAIT queue.",
            metrics: "Main: RUNNING | Logger: BLOCKED (I/O)",
            scene: {
              mode: "lifecycle",
              threads: [
                { name: "main", state: "RUNNING", core: 0 },
                { name: "logger", state: "BLOCKED", core: -1 },
                { name: "worker", state: "READY", core: -1 }
              ]
            }
          },
          {
            line: 17,
            explanation: "main calls worker.join(). Main leaves CPU Core 0 and enters BLOCKED state while worker executes on Core 1.",
            metrics: "Main: BLOCKED (join) | Worker: RUNNING",
            scene: {
              mode: "lifecycle",
              threads: [
                { name: "main", state: "BLOCKED", core: -1 },
                { name: "logger", state: "READY", core: -1 },
                { name: "worker", state: "RUNNING", core: 1 }
              ]
            }
          },
          {
            line: 18,
            explanation: "worker completes and transitions to TERMINATED. The OS wakes main back into READY -> RUNNING to exit cleanly.",
            metrics: "Main: RUNNING | Worker: TERMINATED",
            scene: {
              mode: "lifecycle",
              threads: [
                { name: "main", state: "RUNNING", core: 0 },
                { name: "logger", state: "TERMINATED", core: -1 },
                { name: "worker", state: "TERMINATED", core: -1 }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: "races-atomics",
    shortTitle: "3. Races & Atomics",
    category: "Mutual Exclusion",
    variants: [
      {
        id: "data-race-rmw",
        label: "Data Race (Lost Update)",
        filename: "rmw_data_race.cpp",
        standard: "C++11",
        vizBadge: "MEMORY INTERLEAVING · 3D REGISTERS",
        vizTitle: "Non-Atomic Read-Modify-Write Interleaving",
        legend: [
          { color: "#38bdf8", label: "Thread A Register" },
          { color: "#f59e0b", label: "Thread B Register" },
          { color: "#f43f5e", label: "Overwritten / Lost Update" }
        ],
        code: `int shared_hits = 10; // Shared heap/global memory

void record_hit() {
    int reg = shared_hits; // Step 1: READ from RAM into CPU register
    reg = reg + 1;         // Step 2: MODIFY inside local ALU
    shared_hits = reg;     // Step 3: WRITE register back to RAM
}`,
        steps: [
          {
            line: 4,
            explanation: "Thread A executes READ: loads shared_hits (10) from RAM into Core 0's local register (regA = 10).",
            metrics: "RAM: 10 | regA: 10 | regB: ?",
            scene: {
              mode: "atomic",
              isAtomic: false,
              ramValue: 10,
              regA: "10",
              regB: "—",
              activeOp: "READ_A",
              conflict: false
            }
          },
          {
            line: 4,
            explanation: "Context switch / concurrent load! Thread B also executes READ before Thread A writes back, loading stale value 10 into regB.",
            metrics: "RAM: 10 | regA: 10 | regB: 10 (STALE!)",
            scene: {
              mode: "atomic",
              isAtomic: false,
              ramValue: 10,
              regA: "10",
              regB: "10",
              activeOp: "READ_B",
              conflict: true
            }
          },
          {
            line: 5,
            explanation: "Both cores independently execute MODIFY in their private ALUs: regA becomes 11 and regB becomes 11.",
            metrics: "RAM: 10 | regA: 11 | regB: 11",
            scene: {
              mode: "atomic",
              isAtomic: false,
              ramValue: 10,
              regA: "11",
              regB: "11",
              activeOp: "MODIFY_BOTH",
              conflict: true
            }
          },
          {
            line: 6,
            explanation: "WRITE collision: Thread A writes 11 to RAM, then Thread B overwrites RAM with 11. Two hits occurred, but RAM is 11 instead of 12!",
            metrics: "RAM: 11 (Expected 12 · 1 LOST UPDATE)",
            scene: {
              mode: "atomic",
              isAtomic: false,
              ramValue: 11,
              regA: "11",
              regB: "11",
              activeOp: "WRITE_RACE",
              conflict: true
            }
          }
        ]
      },
      {
        id: "std-atomic-cas",
        label: "std::atomic Hardware Lock",
        filename: "atomic_fetch_add.cpp",
        standard: "C++20 <atomic>",
        vizBadge: "HARDWARE ATOMICITY · 3D BUS LOCK",
        vizTitle: "Indivisible Hardware fetch_add Without OS Mutex",
        legend: [
          { color: "#20b486", label: "Atomic Cache-Coherent Line" },
          { color: "#38bdf8", label: "Thread A" },
          { color: "#f59e0b", label: "Thread B" }
        ],
        code: `#include <atomic>

std::atomic<int> shared_hits{10};

void record_hit_safe() {
    // Single indivisible hardware instruction (LOCK XADD on x86)
    shared_hits.fetch_add(1, std::memory_order_seq_cst);
}`,
        steps: [
          {
            line: 7,
            explanation: "Thread A issues hardware LOCK XADD: the CPU cache controller claims exclusive MESI ownership of the cache line during R-M-W.",
            metrics: "RAM: 10 -> 11 | Cache Line: EXCLUSIVE (Core 0)",
            scene: {
              mode: "atomic",
              isAtomic: true,
              ramValue: 11,
              regA: "+1",
              regB: "WAIT",
              activeOp: "ATOMIC_A",
              conflict: false
            }
          },
          {
            line: 7,
            explanation: "Thread B's fetch_add automatically serializes on the cache line after Thread A commits 11, incrementing cleanly to 12.",
            metrics: "RAM: 11 -> 12 | Zero Lost Updates",
            scene: {
              mode: "atomic",
              isAtomic: true,
              ramValue: 12,
              regA: "DONE",
              regB: "+1",
              activeOp: "ATOMIC_B",
              conflict: false
            }
          }
        ]
      }
    ]
  },
  {
    id: "mutex-liveness",
    shortTitle: "4. Locks & Liveness",
    category: "Locks & Deadlock",
    variants: [
      {
        id: "deadlock-cycle",
        label: "Circular Deadlock vs scoped_lock",
        filename: "deadlock_vs_scoped.cpp",
        standard: "C++17 <mutex>",
        vizBadge: "LIVENESS GRAPH · 3D RESOURCE WAIT",
        vizTitle: "Circular Wait Deadlock vs. std::scoped_lock Avoidance",
        legend: [
          { color: "#20b486", label: "Owned Mutex" },
          { color: "#f43f5e", label: "Blocked / Circular Wait" },
          { color: "#38bdf8", label: "Worker Thread" }
        ],
        code: `#include <mutex>

std::mutex db_mtx, log_mtx;

void thread_one_buggy() {
    std::unique_lock<std::mutex> l1(db_mtx);  // Acquires db_mtx
    std::unique_lock<std::mutex> l2(log_mtx); // Waits for log_mtx...
}

void thread_two_buggy() {
    std::unique_lock<std::mutex> l2(log_mtx); // Acquires log_mtx
    std::unique_lock<std::mutex> l1(db_mtx);  // Waits for db_mtx -> DEADLOCK!
}

void safe_both() {
    std::scoped_lock guard(db_mtx, log_mtx);  // Deadlock-free simultaneous lock
}`,
        steps: [
          {
            line: 6,
            explanation: "Thread 1 acquires db_mtx (green link), while Thread 2 simultaneously acquires log_mtx (green link).",
            metrics: "db_mtx: T1 | log_mtx: T2 | Status: Running",
            scene: {
              mode: "deadlock",
              deadlocked: false,
              resolved: false,
              t1Holds: "db",
              t2Holds: "log",
              t1Wants: null,
              t2Wants: null
            }
          },
          {
            line: 12,
            explanation: "DEADLOCK! Thread 1 blocks waiting for log_mtx (held by T2) while Thread 2 blocks waiting for db_mtx (held by T1). Neither can ever proceed.",
            metrics: "Status: DEADLOCKED (Circular Wait Cycle)",
            scene: {
              mode: "deadlock",
              deadlocked: true,
              resolved: false,
              t1Holds: "db",
              t2Holds: "log",
              t1Wants: "log",
              t2Wants: "db"
            }
          },
          {
            line: 16,
            explanation: "Fix with C++17 std::scoped_lock(db_mtx, log_mtx): uses lock-avoidance protocol so one thread acquires both locks atomically while the other waits cleanly.",
            metrics: "Status: LIVENESS RESTORED (std::scoped_lock)",
            scene: {
              mode: "deadlock",
              deadlocked: false,
              resolved: true,
              t1Holds: "both",
              t2Holds: null,
              t1Wants: null,
              t2Wants: "both"
            }
          }
        ]
      },
      {
        id: "shared-mutex-rw",
        label: "std::shared_mutex (Readers/Writer)",
        filename: "routing_table_rw.cpp",
        standard: "C++17 <shared_mutex>",
        vizBadge: "READERS-WRITER LOCK · 3D GATE",
        vizTitle: "Concurrent Shared Readers vs. Exclusive Writer",
        legend: [
          { color: "#38bdf8", label: "Shared Reader (shared_lock)" },
          { color: "#f59e0b", label: "Exclusive Writer (unique_lock)" },
          { color: "#20b486", label: "Routing Table Resource" }
        ],
        code: `#include <shared_mutex>
#include <vector>

std::shared_mutex route_mtx;
std::vector<int> routes = {10, 20, 30};

int lookup_route(int idx) {
    std::shared_lock<std::shared_mutex> rlock(route_mtx); // Multiple allowed!
    return routes[idx];
}

void update_route(int idx, int next_hop) {
    std::unique_lock<std::shared_mutex> wlock(route_mtx); // Exclusive access
    routes[idx] = next_hop;
}`,
        steps: [
          {
            line: 8,
            explanation: "Three reader threads call lookup_route() with std::shared_lock. Because no writer is active, all 3 read the routing table concurrently!",
            metrics: "Active Readers: 3 | Active Writers: 0",
            scene: {
              mode: "rwlock",
              phase: "READERS_ACTIVE",
              readersInside: [0, 1, 2],
              writerState: "IDLE"
            }
          },
          {
            line: 13,
            explanation: "A writer calls update_route() with std::unique_lock. It waits for active readers to drain, then locks out all new readers while mutating routes.",
            metrics: "Active Readers: 0 | Active Writers: 1 (EXCLUSIVE)",
            scene: {
              mode: "rwlock",
              phase: "WRITER_ACTIVE",
              readersInside: [],
              writerState: "ACTIVE"
            }
          }
        ]
      }
    ]
  },
  {
    id: "sync-primitives",
    shortTitle: "5. Monitor, Sem & Barrier",
    category: "Synchronization",
    variants: [
      {
        id: "barrier-phases",
        label: "C++20 std::barrier Phases",
        filename: "stencil_barrier.cpp",
        standard: "C++20 <barrier>",
        vizBadge: "MULTI-PHASE BARRIER · 3D RENDEZVOUS",
        vizTitle: "4-Thread Stencil Computation Synchronized by std::barrier",
        legend: [
          { color: "#38bdf8", label: "Computing Phase 1" },
          { color: "#f59e0b", label: "Waiting at Barrier" },
          { color: "#20b486", label: "Released to Phase 2" }
        ],
        code: `#include <barrier>
#include <vector>

std::barrier phase_barrier(4);

void simulate_step(int tid, std::vector<double>& grid) {
    double next = 0.5 * (grid[tid] + grid[tid + 1]); // Phase 1: Read neighbors
    phase_barrier.arrive_and_wait();                 // Wait until all 4 arrive!
    grid[tid] = next;                                // Phase 2: Safe overwrite
}`,
        steps: [
          {
            line: 7,
            explanation: "Phase 1: All 4 threads read neighbor cells concurrently. Thread 0 and Thread 2 finish early, while Thread 1 and Thread 3 are still computing.",
            metrics: "Arrived: 2 / 4 | Barrier Gate: CLOSED",
            scene: {
              mode: "barrier",
              threadStates: ["WAITING", "PHASE1", "WAITING", "PHASE1"],
              gateOpen: false
            }
          },
          {
            line: 8,
            explanation: "Thread 1 arrives (3/4), still blocked so it doesn't overwrite grid[1] before Thread 3 finishes reading it.",
            metrics: "Arrived: 3 / 4 | Barrier Gate: CLOSED",
            scene: {
              mode: "barrier",
              threadStates: ["WAITING", "WAITING", "WAITING", "PHASE1"],
              gateOpen: false
            }
          },
          {
            line: 9,
            explanation: "Thread 3 reaches arrive_and_wait() (4/4)! The barrier drops and all 4 threads advance together into Phase 2 to write their updated grid cells.",
            metrics: "Arrived: 4 / 4 | Barrier Gate: OPEN -> Phase 2",
            scene: {
              mode: "barrier",
              threadStates: ["PHASE2", "PHASE2", "PHASE2", "PHASE2"],
              gateOpen: true
            }
          }
        ]
      },
      {
        id: "monitor-cv",
        label: "Monitor (Mutex + condition_variable)",
        filename: "bounded_monitor.cpp",
        standard: "C++11 <condition_variable>",
        vizBadge: "MONITOR PATTERN · 3D WAIT SET",
        vizTitle: "Bounded Buffer Monitor: Mutual Exclusion + Condition Waiting",
        legend: [
          { color: "#20b486", label: "Buffer Slot Filled" },
          { color: "#f59e0b", label: "Consumer Sleeping (cv.wait)" },
          { color: "#38bdf8", label: "Producer Active" }
        ],
        code: `#include <condition_variable>
#include <mutex>
#include <queue>

class ChannelMonitor {
    std::mutex mtx;
    std::condition_variable not_empty;
    std::queue<int> buf;
public:
    int receive() {
        std::unique_lock<std::mutex> lk(mtx);
        not_empty.wait(lk, [&]{ return !buf.empty(); }); // Releases mtx & sleeps
        int item = buf.front(); buf.pop();
        return item;
    }
    void send(int item) {
        { std::lock_guard<std::mutex> lk(mtx); buf.push(item); }
        not_empty.notify_one(); // Wakes sleeping consumer
    }
};`,
        steps: [
          {
            line: 12,
            explanation: "Consumer enters receive(), sees buf.empty() == true, atomically releases mtx, and enters the Monitor's condition wait queue.",
            metrics: "Buffer: 0 items | Consumer: SLEEPING on cv",
            scene: {
              mode: "monitor",
              bufferCount: 0,
              consumerState: "SLEEPING",
              producerState: "IDLE"
            }
          },
          {
            line: 17,
            explanation: "Producer acquires mtx, pushes item #42 into buf, releases mtx, and calls notify_one().",
            metrics: "Buffer: 1 item | Producer: NOTIFY_ONE",
            scene: {
              mode: "monitor",
              bufferCount: 1,
              consumerState: "WAKING",
              producerState: "PUSHING"
            }
          },
          {
            line: 13,
            explanation: "Consumer wakes up, reacquires mtx, verifies !buf.empty(), and pops item #42 safely.",
            metrics: "Buffer: 0 items | Consumer: CONSUMED #42",
            scene: {
              mode: "monitor",
              bufferCount: 0,
              consumerState: "ACTIVE",
              producerState: "IDLE"
            }
          }
        ]
      }
    ]
  },
  {
    id: "async-pools",
    shortTitle: "6. Futures & Pools",
    category: "Async & Thread Pools",
    variants: [
      {
        id: "futures-pool",
        label: "Thread Pool & std::future",
        filename: "task_pool_future.cpp",
        standard: "C++17 <future>",
        vizBadge: "TASK DISPATCH · 3D WORKER POOL",
        vizTitle: "Asynchronous Task Queue & Future Shared-State Resolution",
        legend: [
          { color: "#38bdf8", label: "Queued Task" },
          { color: "#20b486", label: "Pool Worker Thread" },
          { color: "#a855f7", label: "std::future Shared State" }
        ],
        code: `#include <future>

// Main UI thread submits 3 tasks to a fixed 2-worker ThreadPool
auto fut1 = pool.submit([] { return render_shadow_map(); });
auto fut2 = pool.submit([] { return compute_physics(); });
auto fut3 = pool.submit([] { return mix_audio_bus(); });

// Main thread stays responsive while workers drain the queue...
int shadows = fut1.get(); // Blocks only if fut1 isn't ready yet`,
        steps: [
          {
            line: 6,
            explanation: "Main thread enqueues 3 tasks and immediately receives 3 std::future handles without blocking. Worker 0 pops Task 1; Worker 1 pops Task 2.",
            metrics: "Queue: 1 pending | Workers: 2/2 Busy | Main: Free",
            scene: {
              mode: "pool",
              queuedTasks: 1,
              worker0: "Task 1 (Shadows)",
              worker1: "Task 2 (Physics)",
              futuresReady: [false, false, false]
            }
          },
          {
            line: 8,
            explanation: "Worker 0 finishes Task 1, fulfills fut1's shared state, and immediately pulls Task 3 from the queue (reusing the existing OS thread!).",
            metrics: "Queue: 0 pending | fut1: READY | Workers: 2/2 Busy",
            scene: {
              mode: "pool",
              queuedTasks: 0,
              worker0: "Task 3 (Audio)",
              worker1: "Task 2 (Physics)",
              futuresReady: [true, false, false]
            }
          },
          {
            line: 9,
            explanation: "Main thread calls fut1.get() and retrieves the shadow map immediately with zero wait because fut1 is already fulfilled.",
            metrics: "fut1.get(): IMMEDIATE | All tasks completing",
            scene: {
              mode: "pool",
              queuedTasks: 0,
              worker0: "Idle",
              worker1: "Idle",
              futuresReady: [true, true, true]
            }
          }
        ]
      }
    ]
  },
  {
    id: "partitioning-cache",
    shortTitle: "7. Partition & Cache",
    category: "Design & Performance",
    variants: [
      {
        id: "block-vs-cyclic",
        label: "Block vs Cyclic Decomposition",
        filename: "domain_partitioning.cpp",
        standard: "C++20",
        vizBadge: "DATA DECOMPOSITION · 3D WORKLOAD",
        vizTitle: "Contiguous Block vs. Interleaved Cyclic Load Balancing",
        legend: [
          { color: "#38bdf8", label: "Worker 0" },
          { color: "#20b486", label: "Worker 1" },
          { color: "#f59e0b", label: "Worker 2" },
          { color: "#a855f7", label: "Worker 3" }
        ],
        code: `// Block Decomposition: contiguous chunks
// Worker tid gets [tid * (N/P) .. (tid+1) * (N/P) - 1]
void block_partition(int tid, int P, int N);

// Cyclic Decomposition: round-robin stride
// Worker tid gets indices: tid, tid + P, tid + 2*P, ...
void cyclic_partition(int tid, int P, int N) {
    for (int i = tid; i < N; i += P) process(i);
}`,
        steps: [
          {
            line: 3,
            explanation: "Block Partitioning (N=16, P=4): Each worker receives 4 adjacent elements. Great spatial cache locality, but imbalanced if work grows with index i.",
            metrics: "Pattern: BLOCK | Locality: High | Balance: Skewed if non-uniform",
            scene: {
              mode: "partition",
              pattern: "BLOCK",
              totalItems: 16,
              workers: 4
            }
          },
          {
            line: 7,
            explanation: "Cyclic Partitioning (N=16, P=4): Workers stride by P=4 (0,4,8,12 for W0; 1,5,9,13 for W1). Evenly distributes heavy tail elements across all cores.",
            metrics: "Pattern: CYCLIC | Stride: 4 | Balance: Uniform",
            scene: {
              mode: "partition",
              pattern: "CYCLIC",
              totalItems: 16,
              workers: 4
            }
          }
        ]
      },
      {
        id: "false-sharing",
        label: "False Sharing vs alignas(64)",
        filename: "cache_line_padding.cpp",
        standard: "C++17 alignas",
        vizBadge: "CPU L1 CACHE · 3D CACHE LINES",
        vizTitle: "Cache Line Ping-Pong vs. 64-Byte Cache Line Alignment",
        legend: [
          { color: "#f43f5e", label: "Invalidated Cache Line (Ping-Pong)" },
          { color: "#20b486", label: "Isolated 64B Cache Line" }
        ],
        code: `// BAD: 4 counters packed into a single 64-byte L1 cache line
struct PackedCounters {
    long long count[4]; // 32 bytes total -> shares 1 cache line!
};

// GOOD: Each counter padded to its own 64-byte cache line
struct alignas(64) PaddedCounter {
    long long value = 0;
};
PaddedCounter isolated[4];`,
        steps: [
          {
            line: 3,
            explanation: "False Sharing: Core 0 writes count[0] and invalidates the entire 64-byte cache line in Core 1, Core 2, and Core 3, forcing constant L1 cache misses.",
            metrics: "Cache Line Contention: SEVERE | Speedup: ~0.9x (Slower!)",
            scene: {
              mode: "cache",
              padded: false
            }
          },
          {
            line: 7,
            explanation: "alignas(64) places each counter on its own 64-byte cache line. Cores write concurrently with zero cache-coherency invalidations.",
            metrics: "Cache Line Contention: ZERO | Speedup: ~3.9x",
            scene: {
              mode: "cache",
              padded: true
            }
          }
        ]
      }
    ]
  },
  {
    id: "mpi-distributed",
    shortTitle: "8. MPI Collectives",
    category: "Distributed MPI",
    variants: [
      {
        id: "mpi-collectives-suite",
        label: "Bcast, Scatter, Gather, Reduce & Scan",
        filename: "mpi_collectives_demo.cpp",
        standard: "C++ MPI",
        vizBadge: "DISTRIBUTED MPI · 3D NODE CLUSTER",
        vizTitle: "Collective Communication Across 4 Distributed MPI Ranks",
        legend: [
          { color: "#f59e0b", label: "Root Process (Rank 0)" },
          { color: "#38bdf8", label: "Worker Ranks (1..3)" },
          { color: "#20b486", label: "Transferred / Reduced Data" }
        ],
        code: `#include <mpi.h>

// 1. MPI_Bcast: Root 0 sends same config value to all ranks
MPI_Bcast(&config, 1, MPI_INT, 0, MPI_COMM_WORLD);

// 2. MPI_Scatter: Root 0 splits array [10, 20, 30, 40] -> 1 per rank
MPI_Scatter(arr, 1, MPI_INT, &my_val, 1, MPI_INT, 0, MPI_COMM_WORLD);

// 3. MPI_Reduce (MPI_SUM): Combines [10, 20, 30, 40] -> 100 at Root 0
MPI_Reduce(&my_val, &total, 1, MPI_INT, MPI_SUM, 0, MPI_COMM_WORLD);

// 4. MPI_Scan (MPI_SUM): Inclusive prefix sums -> [10, 30, 60, 100]
MPI_Scan(&my_val, &prefix, 1, MPI_INT, MPI_SUM, MPI_COMM_WORLD);`,
        steps: [
          {
            line: 4,
            explanation: "MPI_Bcast: Root (Rank 0) broadcasts config = 99 to every process in MPI_COMM_WORLD so all ranks hold [99].",
            metrics: "Collective: MPI_Bcast | Rank 0 -> Ranks 0,1,2,3",
            scene: {
              mode: "mpi",
              op: "BCAST",
              nodeValues: ["99", "99", "99", "99"],
              rootHighlight: true
            }
          },
          {
            line: 7,
            explanation: "MPI_Scatter: Root (Rank 0) distributes one chunk of [10, 20, 30, 40] to each rank: R0=10, R1=20, R2=30, R3=40.",
            metrics: "Collective: MPI_Scatter | 1 element per rank",
            scene: {
              mode: "mpi",
              op: "SCATTER",
              nodeValues: ["10", "20", "30", "40"],
              rootHighlight: true
            }
          },
          {
            line: 10,
            explanation: "MPI_Reduce (MPI_SUM): Sums local values across all 4 ranks and delivers the single total (100) exclusively to Root (Rank 0).",
            metrics: "Collective: MPI_Reduce | Result at Rank 0 = 100",
            scene: {
              mode: "mpi",
              op: "REDUCE",
              nodeValues: ["100", "(20)", "(30)", "(40)"],
              rootHighlight: true
            }
          },
          {
            line: 13,
            explanation: "MPI_Scan (MPI_SUM): Inclusive prefix reduction! Rank i receives sum(0..i): R0=10, R1=30, R2=60, R3=100.",
            metrics: "Collective: MPI_Scan | Prefix: [10, 30, 60, 100]",
            scene: {
              mode: "mpi",
              op: "SCAN",
              nodeValues: ["10", "30", "60", "100"],
              rootHighlight: false
            }
          }
        ]
      }
    ]
  },
  {
    id: "thread-pool-internals",
    shortTitle: "9. Thread Pool Internals",
    category: "Thread Pool Architecture",
    variants: [
      {
        id: "pool-lifecycle-impl",
        label: "Enqueue, Worker Loop & Shutdown",
        filename: "fixed_thread_pool.cpp",
        standard: "C++17 <condition_variable>",
        vizBadge: "THREAD POOL INTERNALS · 3D ENGINE",
        vizTitle: "FixedThreadPool: Mutex Queue, Condition Variable & Graceful Teardown",
        legend: [
          { color: "#0284c7", label: "Queued Task / Enqueue" },
          { color: "#d97706", label: "Sleeping on cv.wait()" },
          { color: "#15966f", label: "Executing Outside Lock" },
          { color: "#e11d48", label: "Stop Flag / Shutdown" }
        ],
        code: `#include <condition_variable>
#include <functional>
#include <mutex>
#include <queue>
#include <thread>
#include <vector>

class FixedThreadPool {
    std::vector<std::thread> workers;
    std::queue<std::function<void()>> tasks;
    std::mutex queue_mtx;
    std::condition_variable cv;
    bool stop = false;

public:
    explicit FixedThreadPool(size_t num_threads) {
        for (size_t i = 0; i < num_threads; ++i) {
            workers.emplace_back([this] {
                for (;;) {
                    std::function<void()> job;
                    {
                        std::unique_lock<std::mutex> lk(queue_mtx);
                        cv.wait(lk, [this] { return stop || !tasks.empty(); });
                        if (stop && tasks.empty()) return;
                        job = std::move(tasks.front());
                        tasks.pop();
                    } // Mutex released BEFORE running job!
                    job();
                }
            });
        }
    }

    template <typename Fn>
    void enqueue(Fn&& fn) {
        {
            std::lock_guard<std::mutex> lk(queue_mtx);
            tasks.emplace(std::forward<Fn>(fn));
        }
        cv.notify_one();
    }

    ~FixedThreadPool() {
        { std::lock_guard<std::mutex> lk(queue_mtx); stop = true; }
        cv.notify_all();
        for (auto& w : workers) w.join();
    }
};`,
        steps: [
          {
            line: 23,
            explanation: "Initialization: FixedThreadPool(3) spawns 3 persistent worker threads. With tasks empty and stop == false, all 3 release queue_mtx and sleep inside cv.wait() using 0% CPU.",
            metrics: "Queue: 0 | Mutex: UNLOCKED | Workers: 3 Sleeping on CV",
            scene: {
              mode: "poolInternals",
              mutexOwner: "NONE",
              stopFlag: false,
              queueItems: [],
              workers: [
                { state: "SLEEPING", job: "cv.wait()" },
                { state: "SLEEPING", job: "cv.wait()" },
                { state: "SLEEPING", job: "cv.wait()" }
              ],
              notifyPulse: null
            }
          },
          {
            line: 38,
            explanation: "Producer calls enqueue(JobA): acquires queue_mtx via std::lock_guard, pushes JobA into the FIFO std::queue, and immediately releases the lock on scope exit.",
            metrics: "Queue: [JobA] | Mutex: PRODUCER (enqueue) | Workers: 3 Sleeping",
            scene: {
              mode: "poolInternals",
              mutexOwner: "PRODUCER",
              stopFlag: false,
              queueItems: ["JobA"],
              workers: [
                { state: "SLEEPING", job: "cv.wait()" },
                { state: "SLEEPING", job: "cv.wait()" },
                { state: "SLEEPING", job: "cv.wait()" }
              ],
              notifyPulse: null
            }
          },
          {
            line: 40,
            explanation: "cv.notify_one() wakes Worker 0. Worker 0 reacquires queue_mtx, checks the predicate (stop || !tasks.empty()), moves JobA out, and pops the queue.",
            metrics: "Queue: [] | Mutex: WORKER 0 (pop) | notify_one() -> W0",
            scene: {
              mode: "poolInternals",
              mutexOwner: "W0",
              stopFlag: false,
              queueItems: [],
              workers: [
                { state: "POPPING", job: "pop(JobA)" },
                { state: "SLEEPING", job: "cv.wait()" },
                { state: "SLEEPING", job: "cv.wait()" }
              ],
              notifyPulse: "ONE"
            }
          },
          {
            line: 28,
            explanation: "Critical Design Detail: Worker 0 exits the inner block and unlocks queue_mtx BEFORE calling job(). While W0 runs JobA, JobB and JobC are enqueued and picked up concurrently by W1 and W2!",
            metrics: "Queue: [] | Mutex: UNLOCKED | All 3 Workers Running in Parallel",
            scene: {
              mode: "poolInternals",
              mutexOwner: "NONE",
              stopFlag: false,
              queueItems: [],
              workers: [
                { state: "RUNNING", job: "JobA()" },
                { state: "RUNNING", job: "JobB()" },
                { state: "RUNNING", job: "JobC()" }
              ],
              notifyPulse: null
            }
          },
          {
            line: 44,
            explanation: "Destructor ~FixedThreadPool() begins: acquires queue_mtx, sets stop = true, releases the lock, and calls cv.notify_all() so no sleeping worker remains stranded forever.",
            metrics: "stop = true | cv.notify_all() Broadcast | Waking All Workers",
            scene: {
              mode: "poolInternals",
              mutexOwner: "DESTRUCTOR",
              stopFlag: true,
              queueItems: [],
              workers: [
                { state: "EXITING", job: "stop==true" },
                { state: "EXITING", job: "stop==true" },
                { state: "EXITING", job: "stop==true" }
              ],
              notifyPulse: "ALL"
            }
          },
          {
            line: 46,
            explanation: "Graceful Teardown: Each worker sees (stop && tasks.empty()) and returns from its loop. The destructor calls w.join() on every worker before freeing pool memory.",
            metrics: "stop = true | All 3 Workers Joined & Terminated Cleanly",
            scene: {
              mode: "poolInternals",
              mutexOwner: "NONE",
              stopFlag: true,
              queueItems: [],
              workers: [
                { state: "JOINED", job: "Terminated" },
                { state: "JOINED", job: "Terminated" },
                { state: "JOINED", job: "Terminated" }
              ],
              notifyPulse: null
            }
          }
        ]
      }
    ]
  }
];