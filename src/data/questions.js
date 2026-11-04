// ─── Question Bank ────────────────────────────────────────────────
// All questions are fixed and ordered — no random data.
// Each question has: id, text, timeLimit (seconds), keywords (for scoring), hint.

export const TOPICS = [
  'Data Structures & Algorithms',
  'System Design',
  'HR & Communication',
  'Behavioural',
  'Problem Solving',
];

export const TOPIC_META = {
  'Data Structures & Algorithms': { icon: '⚡', time: '20-30 min', color: '#6366f1' },
  'System Design':                { icon: '🏗️', time: '25-35 min', color: '#0ea5e9' },
  'HR & Communication':           { icon: '💬', time: '15-20 min', color: '#10b981' },
  'Behavioural':                  { icon: '🧩', time: '20-25 min', color: '#f59e0b' },
  'Problem Solving':              { icon: '🔍', time: '20-30 min', color: '#ef4444' },
};

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const questionBank = {
  'Data Structures & Algorithms': {
    Easy: [
      {
        id: 'dsa-e1',
        question: 'What is the difference between a Stack and a Queue? Give a real-world example of each.',
        timeLimit: 120,
        keywords: ['stack', 'queue', 'lifo', 'fifo', 'push', 'pop', 'enqueue', 'dequeue', 'last in first out', 'first in first out'],
        hint: 'Think about the order elements are added and removed: Last-In-First-Out vs First-In-First-Out.',
      },
      {
        id: 'dsa-e2',
        question: 'What is the difference between an Array and a Linked List? When would you prefer one over the other?',
        timeLimit: 120,
        keywords: ['array', 'linked list', 'random access', 'dynamic', 'memory', 'insertion', 'deletion', 'contiguous', 'pointer', 'O(1)'],
        hint: 'Compare random access time, insertion/deletion cost, and memory layout.',
      },
      {
        id: 'dsa-e3',
        question: 'Explain Big-O notation. What does O(1), O(n), and O(n²) mean? Give an example of each.',
        timeLimit: 150,
        keywords: ['big-o', 'time complexity', 'constant', 'linear', 'quadratic', 'algorithm', 'input size', 'worst case', 'efficiency', 'growth'],
        hint: 'Big-O describes how runtime scales with input size. Give a code example for each.',
      },
      {
        id: 'dsa-e4',
        question: 'Explain what recursion is. What are the two essential components every recursive function must have?',
        timeLimit: 120,
        keywords: ['recursion', 'base case', 'recursive case', 'call stack', 'function', 'self', 'terminate', 'stack overflow', 'fibonacci'],
        hint: 'Without a base case, recursion never stops. Describe both components with an example.',
      },
      {
        id: 'dsa-e5',
        question: 'What is a Binary Search Tree (BST)? Describe its key properties and typical operations.',
        timeLimit: 150,
        keywords: ['binary search tree', 'bst', 'left', 'right', 'node', 'root', 'sorted', 'search', 'insert', 'delete'],
        hint: 'Define the BST ordering property and explain search, insertion, and deletion operations.',
      },
    ],
    Medium: [
      {
        id: 'dsa-m1',
        question: 'Explain BFS (Breadth-First Search) and DFS (Depth-First Search). When would you use each?',
        timeLimit: 180,
        keywords: ['bfs', 'dfs', 'breadth', 'depth', 'queue', 'stack', 'shortest path', 'graph', 'level', 'visited'],
        hint: 'BFS uses a queue and finds shortest paths. DFS uses a stack and is good for exploring all paths.',
      },
      {
        id: 'dsa-m2',
        question: 'What is a Hash Table? Explain how it works and how it handles collisions.',
        timeLimit: 180,
        keywords: ['hash table', 'hash function', 'collision', 'chaining', 'open addressing', 'key', 'value', 'O(1)', 'bucket', 'load factor'],
        hint: 'Explain the hash function, what a collision is, and two strategies to resolve it (chaining, open addressing).',
      },
      {
        id: 'dsa-m3',
        question: 'What is dynamic programming? Explain with a specific example such as Fibonacci or the Knapsack problem.',
        timeLimit: 240,
        keywords: ['dynamic programming', 'memoization', 'tabulation', 'subproblem', 'overlapping', 'optimal substructure', 'fibonacci', 'cache', 'bottom-up', 'top-down'],
        hint: 'DP solves problems by breaking them into overlapping subproblems and caching results to avoid recomputation.',
      },
      {
        id: 'dsa-m4',
        question: 'Compare Quick Sort and Merge Sort. What are their time and space complexities?',
        timeLimit: 180,
        keywords: ['quick sort', 'merge sort', 'pivot', 'divide and conquer', 'O(n log n)', 'O(n²)', 'in-place', 'stable', 'worst case', 'average case'],
        hint: 'Compare average vs worst-case time, space complexity (in-place vs not), and stability.',
      },
      {
        id: 'dsa-m5',
        question: 'What is a Heap data structure? Explain min-heap vs max-heap and how it implements a Priority Queue.',
        timeLimit: 180,
        keywords: ['heap', 'min heap', 'max heap', 'priority queue', 'complete binary tree', 'heapify', 'O(log n)', 'root', 'parent', 'child'],
        hint: 'Describe the heap property, structure, and how insert/extract-min operations maintain it.',
      },
    ],
    Hard: [
      {
        id: 'dsa-h1',
        question: "Explain Dijkstra's shortest path algorithm. Walk through the steps and discuss its time complexity and limitations.",
        timeLimit: 300,
        keywords: ['dijkstra', 'shortest path', 'greedy', 'priority queue', 'negative weight', 'weighted graph', 'visited', 'relax', 'O(V log V)', 'edge'],
        hint: "Dijkstra doesn't work with negative edge weights. Describe the greedy selection and relaxation process.",
      },
      {
        id: 'dsa-h2',
        question: 'What are Tries (prefix trees)? When are they more efficient than hash maps? Give a concrete use case.',
        timeLimit: 240,
        keywords: ['trie', 'prefix tree', 'autocomplete', 'character', 'node', 'O(m)', 'string', 'dictionary', 'search', 'insert'],
        hint: 'Tries excel at prefix-based lookups. Mention autocomplete, spell-checkers, or IP routing.',
      },
      {
        id: 'dsa-h3',
        question: 'Explain topological sort. What algorithms solve it and what graph property is required?',
        timeLimit: 300,
        keywords: ['topological sort', 'DAG', 'directed acyclic graph', 'kahn', 'DFS', 'in-degree', 'cycle', 'dependency', 'order'],
        hint: "Topological sort only works on DAGs. Explain Kahn's algorithm (BFS-based) or the DFS approach.",
      },
      {
        id: 'dsa-h4',
        question: 'Describe amortised time complexity. Use dynamic arrays (ArrayList) as your example.',
        timeLimit: 240,
        keywords: ['amortized', 'dynamic array', 'doubling', 'O(1)', 'average', 'resizing', 'cost', 'operation', 'aggregate', 'capacity'],
        hint: 'Amortised analysis averages cost over a sequence of operations. Most inserts are O(1), resize is O(n) but rare.',
      },
      {
        id: 'dsa-h5',
        question: 'What is the difference between a B-Tree and a B+ Tree? Why are B+ Trees used in databases?',
        timeLimit: 300,
        keywords: ['b-tree', 'b+ tree', 'database', 'index', 'leaf node', 'internal node', 'disk', 'range query', 'linked list', 'storage'],
        hint: 'In B+ Trees, data is only in leaf nodes (linked together), making range queries much faster.',
      },
    ],
  },

  'System Design': {
    Easy: [
      {
        id: 'sd-e1',
        question: 'What is the difference between horizontal and vertical scaling? Give advantages and disadvantages of each.',
        timeLimit: 120,
        keywords: ['horizontal', 'vertical', 'scale out', 'scale up', 'server', 'CPU', 'RAM', 'load balancer', 'cost', 'availability'],
        hint: 'Horizontal = more machines (scale out). Vertical = bigger machine (scale up). Discuss limits of each.',
      },
      {
        id: 'sd-e2',
        question: 'What is caching and why is it important? Name two caching strategies and when to use them.',
        timeLimit: 120,
        keywords: ['cache', 'redis', 'memcached', 'LRU', 'TTL', 'hit rate', 'miss', 'write-through', 'write-back', 'performance'],
        hint: 'Caching reduces DB load and latency. Compare write-through, write-back, and cache eviction policies.',
      },
      {
        id: 'sd-e3',
        question: 'What is a CDN (Content Delivery Network)? How does it improve application performance?',
        timeLimit: 120,
        keywords: ['cdn', 'content delivery', 'edge server', 'latency', 'geographic', 'static', 'cache', 'origin server', 'user', 'global'],
        hint: 'CDNs cache static content at edge servers geographically close to users, reducing latency.',
      },
      {
        id: 'sd-e4',
        question: 'What is a load balancer? Describe at least two load balancing algorithms.',
        timeLimit: 150,
        keywords: ['load balancer', 'round robin', 'least connections', 'weighted', 'health check', 'distribute', 'server', 'traffic', 'availability'],
        hint: 'Compare Round Robin, Least Connections, and IP Hash strategies. Mention health checks.',
      },
      {
        id: 'sd-e5',
        question: 'What is the difference between SQL and NoSQL databases? When would you choose NoSQL?',
        timeLimit: 150,
        keywords: ['SQL', 'NoSQL', 'relational', 'schema', 'ACID', 'MongoDB', 'Cassandra', 'flexible', 'horizontal', 'unstructured'],
        hint: 'Compare schema flexibility, ACID compliance, scalability, and typical use cases.',
      },
    ],
    Medium: [
      {
        id: 'sd-m1',
        question: 'Design a URL shortener like bit.ly. Describe your architecture, components, and database choice.',
        timeLimit: 300,
        keywords: ['URL shortener', 'hash', 'redirect', 'database', 'cache', 'unique ID', '301', '302', 'load balancer', 'analytics'],
        hint: 'Cover ID generation strategy, storage, redirect logic, caching, analytics, and scalability.',
      },
      {
        id: 'sd-m2',
        question: 'Explain the CAP theorem. Give a real-world example of a CP system and an AP system.',
        timeLimit: 240,
        keywords: ['CAP', 'consistency', 'availability', 'partition tolerance', 'Zookeeper', 'Cassandra', 'eventual consistency', 'trade-off', 'distributed'],
        hint: 'All distributed systems must tolerate partitions — the trade-off is between C and A. Give examples like Zookeeper (CP) and Cassandra (AP).',
      },
      {
        id: 'sd-m3',
        question: 'How would you design a rate limiter for an API? Describe at least two algorithms for implementing it.',
        timeLimit: 240,
        keywords: ['rate limiter', 'token bucket', 'leaky bucket', 'fixed window', 'sliding window', 'Redis', 'throttle', 'API', 'limit', 'request'],
        hint: 'Describe Token Bucket or Sliding Window algorithms. Discuss where state is stored (Redis) for distributed rate limiting.',
      },
      {
        id: 'sd-m4',
        question: 'What is database sharding? Explain common sharding strategies and their challenges.',
        timeLimit: 240,
        keywords: ['sharding', 'horizontal partitioning', 'shard key', 'hot shard', 'cross-shard', 'rebalancing', 'consistent hashing', 'database', 'scale'],
        hint: 'Explain shard key selection, hot spots, cross-shard queries, and re-sharding challenges.',
      },
      {
        id: 'sd-m5',
        question: 'What is a message queue? How would you use Kafka to decouple services in a microservices architecture?',
        timeLimit: 240,
        keywords: ['message queue', 'Kafka', 'producer', 'consumer', 'topic', 'decouple', 'async', 'microservices', 'event', 'partition'],
        hint: 'Explain async communication, topics/partitions, consumer groups, and how this improves resilience.',
      },
    ],
    Hard: [
      {
        id: 'sd-h1',
        question: 'Design a distributed file storage system like Google Drive, focusing on scalability and fault tolerance.',
        timeLimit: 420,
        keywords: ['file storage', 'chunk', 'replication', 'metadata', 'blob storage', 'S3', 'CDN', 'versioning', 'fault tolerance', 'consistency'],
        hint: 'Think about: file chunking, metadata service, storage nodes, replication factor, and client sync logic.',
      },
      {
        id: 'sd-h2',
        question: 'Design a real-time notification system that can handle 1 million concurrent users.',
        timeLimit: 360,
        keywords: ['WebSocket', 'long polling', 'SSE', 'notification', 'pub-sub', 'fan-out', 'push', 'connection', 'scale', 'queue'],
        hint: 'Compare WebSockets, Server-Sent Events, and long-polling. Explain fan-out strategy and horizontal scaling.',
      },
      {
        id: 'sd-h3',
        question: 'How would you implement distributed transactions across multiple microservices?',
        timeLimit: 360,
        keywords: ['distributed transaction', 'saga', 'two-phase commit', '2PC', 'compensating', 'ACID', 'eventual consistency', 'rollback', 'choreography', 'orchestration'],
        hint: 'Compare 2PC (strong consistency, slow) with the Saga pattern (eventual consistency, more scalable).',
      },
      {
        id: 'sd-h4',
        question: 'Design a search autocomplete system like Google Search that handles millions of queries per second.',
        timeLimit: 420,
        keywords: ['trie', 'autocomplete', 'prefix', 'rank', 'frequency', 'cache', 'distributed', 'shard', 'aggregation', 'latency'],
        hint: 'Cover data structures (Trie), ranking by frequency, hot caching, and distributed sharding strategy.',
      },
      {
        id: 'sd-h5',
        question: 'Explain consistent hashing. How does it minimise data redistribution when servers are added or removed?',
        timeLimit: 300,
        keywords: ['consistent hashing', 'hash ring', 'virtual node', 'server', 'key', 'redistribution', 'minimize', 'load', 'replica', 'clockwise'],
        hint: 'In consistent hashing, only K/N keys need remapping when a server changes. Explain virtual nodes for better load balance.',
      },
    ],
  },

  'HR & Communication': {
    Easy: [
      {
        id: 'hr-e1',
        question: 'Tell me about yourself. Walk me through your background, skills, and what brings you to this role.',
        timeLimit: 150,
        keywords: ['experience', 'background', 'skills', 'education', 'role', 'interest', 'career', 'achieve', 'goal', 'passion'],
        hint: 'Structure: Present → Past → Future. Keep it professional, relevant, and under 2 minutes.',
      },
      {
        id: 'hr-e2',
        question: 'What is your greatest strength? How has it made a measurable impact in your professional life?',
        timeLimit: 120,
        keywords: ['strength', 'skill', 'example', 'helped', 'team', 'project', 'result', 'achieve', 'effectively', 'contribution'],
        hint: 'Choose one genuine strength. Back it up with a specific example showing concrete impact.',
      },
      {
        id: 'hr-e3',
        question: 'Where do you see yourself in 5 years, and how does this role fit into that vision?',
        timeLimit: 120,
        keywords: ['goal', 'career', 'growth', 'learn', 'leadership', 'contribute', 'develop', 'align', 'company', 'future'],
        hint: 'Show ambition. Tie your 5-year goals to what this role and company uniquely offer.',
      },
      {
        id: 'hr-e4',
        question: 'Why do you want to work here specifically? What excites you about this company and this role?',
        timeLimit: 120,
        keywords: ['company', 'culture', 'mission', 'product', 'team', 'opportunity', 'growth', 'align', 'value', 'impact'],
        hint: 'Be specific — mention the company\'s product, mission, or culture. Generic answers fail here.',
      },
      {
        id: 'hr-e5',
        question: 'What is your greatest weakness? How are you actively working to overcome it?',
        timeLimit: 150,
        keywords: ['weakness', 'improve', 'working on', 'learning', 'aware', 'growth', 'action', 'progress', 'honest', 'strategy'],
        hint: 'Be genuine. Show self-awareness and describe specific, concrete steps you are taking to improve.',
      },
    ],
    Medium: [
      {
        id: 'hr-m1',
        question: 'Describe a time you had a conflict with a coworker. How did you resolve it and what did you learn?',
        timeLimit: 180,
        keywords: ['conflict', 'disagreement', 'resolve', 'communication', 'listen', 'perspective', 'empathy', 'outcome', 'professional', 'collaborate'],
        hint: 'Use STAR. Focus on the resolution and lesson learned — do not dwell on the conflict itself.',
      },
      {
        id: 'hr-m2',
        question: 'Tell me about a time you received critical feedback. How did you react and what did you do with it?',
        timeLimit: 180,
        keywords: ['feedback', 'criticism', 'response', 'improve', 'accept', 'action', 'growth', 'learn', 'manager', 'result'],
        hint: 'Show that you can receive feedback constructively without defensiveness, and that you acted on it.',
      },
      {
        id: 'hr-m3',
        question: 'Why are you leaving your current position? What are you looking for that you are not getting there?',
        timeLimit: 150,
        keywords: ['growth', 'opportunity', 'challenge', 'learn', 'career', 'positive', 'professional', 'align', 'value', 'next step'],
        hint: 'Stay positive. Focus on what you are moving toward, not what you are running from.',
      },
      {
        id: 'hr-m4',
        question: 'How do you handle working under pressure or with tight deadlines? Describe a specific example.',
        timeLimit: 150,
        keywords: ['pressure', 'deadline', 'prioritize', 'plan', 'calm', 'organize', 'communicate', 'focus', 'manage', 'deliver'],
        hint: 'Describe your process: prioritisation, communication with stakeholders, and how you maintained quality.',
      },
      {
        id: 'hr-m5',
        question: 'Describe your ideal work environment and management style. What helps you do your best work?',
        timeLimit: 150,
        keywords: ['environment', 'management', 'autonomy', 'collaboration', 'feedback', 'trust', 'flexible', 'grow', 'support', 'culture'],
        hint: 'Be honest but research the company culture. Show adaptability and self-awareness.',
      },
    ],
    Hard: [
      {
        id: 'hr-h1',
        question: 'You disagree strongly with a strategic decision made by senior leadership. How do you handle it?',
        timeLimit: 240,
        keywords: ['disagree', 'leadership', 'communicate', 'professional', 'escalate', 'data', 'respect', 'channel', 'align', 'trust'],
        hint: 'Voice concerns through proper channels using data. Show you can disagree professionally and then commit to the decision.',
      },
      {
        id: 'hr-h2',
        question: 'Tell me about a time you had to advocate for an idea that faced significant resistance. How did you win support?',
        timeLimit: 240,
        keywords: ['advocate', 'persuade', 'data', 'stakeholder', 'communicate', 'listen', 'compromise', 'value', 'influence', 'outcome'],
        hint: 'Explain how you built the case with data, addressed objections, and built a coalition of support.',
      },
      {
        id: 'hr-h3',
        question: 'Describe a situation where you faced a difficult ethical decision at work. How did you reason through it?',
        timeLimit: 240,
        keywords: ['ethical', 'integrity', 'principle', 'stakeholder', 'impact', 'transparent', 'honest', 'decision', 'value', 'outcome'],
        hint: 'Describe the competing interests, how you evaluated them, and what principle guided your decision.',
      },
      {
        id: 'hr-h4',
        question: 'You realise your project is significantly behind schedule. How do you communicate this to stakeholders?',
        timeLimit: 240,
        keywords: ['communicate', 'transparent', 'stakeholder', 'risk', 'plan', 'mitigation', 'escalate', 'early', 'solution', 'priority'],
        hint: 'Proactive, transparent communication with a recovery plan builds trust. Never wait until the deadline.',
      },
      {
        id: 'hr-h5',
        question: 'A key team member suddenly resigns during a critical phase of your project. How do you respond?',
        timeLimit: 240,
        keywords: ['risk', 'contingency', 'redistribute', 'communicate', 'stakeholder', 'priority', 'knowledge transfer', 'team', 'deadline', 'adapt'],
        hint: 'Show leadership: assess impact immediately, communicate proactively, redistribute work, manage expectations.',
      },
    ],
  },

  'Behavioural': {
    Easy: [
      {
        id: 'beh-e1',
        question: 'Tell me about a time you successfully completed a challenging project under a tight deadline.',
        timeLimit: 180,
        keywords: ['deadline', 'plan', 'prioritize', 'team', 'deliver', 'organize', 'communicate', 'result', 'challenge', 'succeed'],
        hint: 'Use STAR: Situation → Task → Action → Result. Quantify the result (time saved, impact delivered).',
      },
      {
        id: 'beh-e2',
        question: 'Describe a time you helped a struggling teammate. What did you do and what was the outcome?',
        timeLimit: 180,
        keywords: ['help', 'team', 'support', 'collaborate', 'empathy', 'communicate', 'problem', 'result', 'relationship', 'improve'],
        hint: 'Show empathy and collaboration. Describe what specific help you provided and its measurable impact.',
      },
      {
        id: 'beh-e3',
        question: 'Tell me about a meaningful goal you set for yourself. How did you achieve it?',
        timeLimit: 150,
        keywords: ['goal', 'plan', 'step', 'track', 'achieve', 'milestone', 'challenge', 'persist', 'result', 'learn'],
        hint: 'Show your goal-setting process, how you tracked progress, and how you overcame obstacles.',
      },
      {
        id: 'beh-e4',
        question: 'Give an example of a time you went above and beyond what was expected in your role.',
        timeLimit: 150,
        keywords: ['initiative', 'above', 'beyond', 'extra', 'impact', 'value', 'proactive', 'contribution', 'recognition', 'team'],
        hint: 'Show initiative and ownership. What specifically did you do extra, and what was the business impact?',
      },
      {
        id: 'beh-e5',
        question: 'Describe a time when you had to quickly adapt to a significant change at work.',
        timeLimit: 150,
        keywords: ['change', 'adapt', 'flexible', 'adjust', 'learn', 'positive', 'challenge', 'outcome', 'mindset', 'process'],
        hint: 'Show flexibility and a positive attitude. What specifically changed in your behaviour or approach?',
      },
    ],
    Medium: [
      {
        id: 'beh-m1',
        question: 'Tell me about a time you failed at something important. What happened and what did you learn?',
        timeLimit: 210,
        keywords: ['fail', 'learn', 'mistake', 'accountability', 'improve', 'growth', 'lesson', 'next time', 'honest', 'outcome'],
        hint: 'Show accountability and self-reflection. What was your specific role in the failure and how did it change you?',
      },
      {
        id: 'beh-m2',
        question: "Describe a situation where you disagreed with your manager's approach. How did you handle it?",
        timeLimit: 210,
        keywords: ['disagree', 'manager', 'respectful', 'communicate', 'evidence', 'listen', 'compromise', 'outcome', 'professional', 'trust'],
        hint: 'Show you can speak up diplomatically while respecting authority and committing to the final decision.',
      },
      {
        id: 'beh-m3',
        question: 'Give an example of a time you had to manage multiple priorities at once. How did you stay organised?',
        timeLimit: 180,
        keywords: ['prioritize', 'organize', 'time management', 'deadline', 'list', 'communicate', 'delegate', 'focus', 'deliver', 'tool'],
        hint: 'Explain your prioritisation framework — how you decided what to do first and how you managed stakeholder expectations.',
      },
      {
        id: 'beh-m4',
        question: 'Tell me about a time you had to make an important decision with incomplete information.',
        timeLimit: 210,
        keywords: ['decision', 'incomplete', 'risk', 'analyze', 'data', 'stakeholder', 'assumption', 'outcome', 'pivot', 'confident'],
        hint: 'Describe how you gathered what you could, made reasonable assumptions, took action, and validated the result.',
      },
      {
        id: 'beh-m5',
        question: 'Describe a time you took on a leadership role even without a formal title.',
        timeLimit: 210,
        keywords: ['leadership', 'initiative', 'team', 'guide', 'coordinate', 'motivate', 'responsibility', 'outcome', 'influence', 'ownership'],
        hint: 'Show ownership and influence without formal authority. How did you earn trust and drive the team toward results?',
      },
    ],
    Hard: [
      {
        id: 'beh-h1',
        question: 'Tell me about a time you had to rebuild trust with a team or stakeholder after a significant setback.',
        timeLimit: 300,
        keywords: ['trust', 'rebuild', 'communicate', 'consistent', 'transparent', 'accountability', 'action', 'relationship', 'time', 'outcome'],
        hint: 'Rebuilding trust takes consistent action over time. What specific behaviours did you commit to changing?',
      },
      {
        id: 'beh-h2',
        question: 'Describe the most complex project you have managed. What made it complex and how did you navigate that?',
        timeLimit: 300,
        keywords: ['complex', 'manage', 'stakeholder', 'risk', 'dependency', 'communicate', 'plan', 'adapt', 'team', 'deliver'],
        hint: 'Highlight complexity factors: cross-functional teams, technical ambiguity, tight timelines, or conflicting priorities.',
      },
      {
        id: 'beh-h3',
        question: 'Tell me about a time you introduced a significant process improvement. How did you get buy-in and scale it?',
        timeLimit: 300,
        keywords: ['process', 'improvement', 'change', 'buy-in', 'data', 'stakeholder', 'demonstrate', 'value', 'pilot', 'outcome'],
        hint: 'Describe: identify problem → build data-backed case → run a pilot → show results → scale.',
      },
      {
        id: 'beh-h4',
        question: 'Describe a time you had to deliver very bad news to a client or senior stakeholder. How did you prepare?',
        timeLimit: 270,
        keywords: ['bad news', 'prepare', 'transparent', 'solution', 'empathy', 'proactive', 'plan', 'communication', 'manage', 'outcome'],
        hint: 'Come prepared with solutions, not just problems. Proactive, empathetic communication turns crises into trust-builders.',
      },
      {
        id: 'beh-h5',
        question: 'Tell me about a time you influenced a critical decision without having the authority to mandate it.',
        timeLimit: 300,
        keywords: ['influence', 'authority', 'data', 'relationship', 'empathy', 'perspective', 'align', 'persuade', 'outcome', 'coalition'],
        hint: 'Influence through data, empathy, and relationships. Describe how you built a coalition and what the outcome was.',
      },
    ],
  },

  'Problem Solving': {
    Easy: [
      {
        id: 'ps-e1',
        question: 'What is your step-by-step approach to debugging a software bug you have never seen before?',
        timeLimit: 150,
        keywords: ['reproduce', 'isolate', 'log', 'debug', 'hypothesis', 'test', 'systematic', 'narrow down', 'root cause', 'fix'],
        hint: 'Describe a repeatable process: reproduce → isolate → hypothesize → test → fix → prevent.',
      },
      {
        id: 'ps-e2',
        question: 'Your web application is loading slowly for users. Walk me through how you would diagnose this.',
        timeLimit: 180,
        keywords: ['performance', 'profiling', 'network', 'database', 'cache', 'CDN', 'front-end', 'back-end', 'bottleneck', 'monitoring'],
        hint: 'Think full stack: front-end rendering time, network latency, API response time, and database queries.',
      },
      {
        id: 'ps-e3',
        question: 'How do you approach a coding problem you do not know how to solve immediately?',
        timeLimit: 150,
        keywords: ['break down', 'understand', 'clarify', 'example', 'brute force', 'optimize', 'pattern', 'step-by-step', 'communicate', 'test'],
        hint: 'Systematic approach: understand the problem → work through examples → brute force → optimise. Communicate every step.',
      },
      {
        id: 'ps-e4',
        question: 'Explain the difference between REST and GraphQL. When would you choose GraphQL over REST?',
        timeLimit: 150,
        keywords: ['REST', 'GraphQL', 'over-fetching', 'under-fetching', 'endpoint', 'query', 'flexible', 'schema', 'mutation', 'subscription'],
        hint: 'GraphQL solves over/under-fetching. Best when clients need highly flexible data requirements.',
      },
      {
        id: 'ps-e5',
        question: 'How would you optimise a slow SQL query? What tools and techniques would you use?',
        timeLimit: 180,
        keywords: ['index', 'EXPLAIN', 'query plan', 'join', 'N+1', 'select', 'cache', 'partition', 'normalize', 'profile'],
        hint: 'Start with EXPLAIN/query plan. Look for missing indexes, N+1 issues, and fetching unnecessary columns.',
      },
    ],
    Medium: [
      {
        id: 'ps-m1',
        question: 'Your production server is experiencing memory leaks. How do you identify, isolate, and fix the issue?',
        timeLimit: 240,
        keywords: ['memory leak', 'profiling', 'heap dump', 'garbage collection', 'monitor', 'APM', 'identify', 'reproduce', 'fix', 'reference'],
        hint: 'Use memory profiling tools (heap snapshots). Identify objects not being released and trace why references persist.',
      },
      {
        id: 'ps-m2',
        question: 'You need to migrate a large production database with zero downtime. What is your strategy?',
        timeLimit: 300,
        keywords: ['migration', 'zero downtime', 'blue-green', 'feature flag', 'dual write', 'backfill', 'rollback', 'test', 'monitor', 'incremental'],
        hint: 'Dual writes, incremental migration, feature flags for cutover, and a tested rollback plan are essential.',
      },
      {
        id: 'ps-m3',
        question: 'How would you design an API that supports both backward compatibility and new features simultaneously?',
        timeLimit: 240,
        keywords: ['versioning', 'backward compatibility', 'deprecation', 'v1', 'v2', 'header', 'URL', 'contract', 'schema', 'migration'],
        hint: 'Discuss URL versioning, header versioning, and a clear deprecation policy with migration guides.',
      },
      {
        id: 'ps-m4',
        question: 'You have 1 hour to fix a critical bug in production affecting all users. Walk through your exact process.',
        timeLimit: 240,
        keywords: ['hotfix', 'rollback', 'prioritize', 'communicate', 'reproduce', 'fix', 'test', 'deploy', 'monitor', 'post-mortem'],
        hint: 'First: notify stakeholders. Then: rollback vs hotfix decision. Deploy → monitor. Always do a post-mortem.',
      },
      {
        id: 'ps-m5',
        question: 'How do you approach and make the case for addressing technical debt in a fast-moving team?',
        timeLimit: 210,
        keywords: ['technical debt', 'refactor', 'prioritize', 'trade-off', 'business', 'velocity', 'boy scout', 'documentation', 'ROI', 'stakeholder'],
        hint: 'Frame technical debt in business terms: slower velocity, more bugs, harder onboarding. Show ROI of fixing it.',
      },
    ],
    Hard: [
      {
        id: 'ps-h1',
        question: 'Design a monitoring and alerting system for a microservices architecture with 50+ services.',
        timeLimit: 360,
        keywords: ['monitoring', 'alerting', 'metrics', 'logs', 'tracing', 'Prometheus', 'Grafana', 'Jaeger', 'SLA', 'on-call'],
        hint: 'Cover the three pillars of observability: metrics (Prometheus), logs (ELK), and traces (Jaeger/Zipkin).',
      },
      {
        id: 'ps-h2',
        question: 'Your team must choose between building a custom solution or buying a third-party service for a core feature. How do you decide?',
        timeLimit: 300,
        keywords: ['build vs buy', 'trade-off', 'cost', 'maintenance', 'control', 'vendor lock-in', 'time to market', 'team expertise', 'criteria', 'decision matrix'],
        hint: 'Evaluate: cost, time-to-market, maintenance burden, control, vendor lock-in, and team expertise.',
      },
      {
        id: 'ps-h3',
        question: 'How would you implement a feature flag system from scratch to support gradual rollouts and A/B testing?',
        timeLimit: 360,
        keywords: ['feature flag', 'toggle', 'rollout', 'percentage', 'user segment', 'A/B test', 'remote config', 'database', 'SDK', 'real-time'],
        hint: 'Cover flag evaluation, targeting rules (user segments, %, geography), SDK design, and real-time updates.',
      },
      {
        id: 'ps-h4',
        question: 'Your team receives thousands of customer support tickets. How do you use data to prioritise and improve the product?',
        timeLimit: 360,
        keywords: ['data analysis', 'categorize', 'trend', 'priority', 'frequency', 'impact', 'user pain', 'feedback loop', 'product', 'roadmap'],
        hint: 'Cluster tickets by theme, quantify impact (frequency × severity × customer tier), and create a data-driven roadmap.',
      },
      {
        id: 'ps-h5',
        question: 'How would you architect a system to guarantee exactly-once message processing in a distributed environment?',
        timeLimit: 420,
        keywords: ['exactly once', 'idempotent', 'deduplication', 'message ID', 'transaction', 'at-least-once', 'at-most-once', 'saga', 'distributed', 'Kafka'],
        hint: 'Explain idempotent consumers, deduplication with unique message IDs, and the transactional outbox pattern.',
      },
    ],
  },
};

// ─── Scoring ──────────────────────────────────────────────────────
export function scoreAnswer(answer, question) {
  if (!answer || answer.trim().length < 3) return 0;

  const words = answer.trim().split(/\s+/);
  const wordCount = words.length;
  const answerLower = answer.toLowerCase();

  // Keyword score (0 – 75)
  const matched = question.keywords.filter(kw =>
    answerLower.includes(kw.toLowerCase())
  );
  const keywordScore = Math.round((matched.length / question.keywords.length) * 75);

  // Length score (0 – 25)
  let lengthScore = 0;
  if (wordCount >= 5 && wordCount < 15) lengthScore = 5;
  else if (wordCount >= 15 && wordCount < 30) lengthScore = 12;
  else if (wordCount >= 30 && wordCount < 60) lengthScore = 20;
  else if (wordCount >= 60) lengthScore = 25;

  return Math.min(keywordScore + lengthScore, 100);
}

// ─── Feedback generation ──────────────────────────────────────────
export function generateSessionFeedback(answers, questions) {
  const positives = [];
  const negatives = [];
  const tips = [];

  answers.forEach((ans, i) => {
    const q = questions[i];
    if (!q) return;
    const matched = q.keywords.filter(kw =>
      (ans.answer || '').toLowerCase().includes(kw.toLowerCase())
    );
    const missed = q.keywords
      .filter(kw => !(ans.answer || '').toLowerCase().includes(kw.toLowerCase()))
      .slice(0, 3);

    const label = q.question.split(' ').slice(0, 6).join(' ') + '…';

    if (ans.skipped) {
      negatives.push(`Q${i + 1} was skipped — "${label}"`);
    } else if (ans.score >= 72) {
      positives.push(`Strong answer on Q${i + 1} — covered ${matched.length}/${q.keywords.length} key concepts`);
    } else if (ans.score >= 45) {
      negatives.push(`Q${i + 1} partial — missed keywords: ${missed.join(', ')}`);
    } else {
      negatives.push(`Q${i + 1} needs work — key terms missing: ${missed.slice(0, 2).join(', ')}`);
    }
  });

  const avg = Math.round(answers.reduce((s, a) => s + (a.score || 0), 0) / (answers.length || 1));

  if (avg >= 80) {
    tips.push('Excellent performance! Try a harder difficulty level next session.');
    tips.push('Work on conciseness — quality over quantity matters in real interviews.');
  } else if (avg >= 60) {
    tips.push('Good foundation. Deepen understanding with concrete examples for each concept.');
    tips.push('Use the STAR method (Situation → Task → Action → Result) for behavioural questions.');
  } else {
    tips.push('Focus on learning the core terminology for each topic in your roadmap.');
    tips.push('Practice answering questions out loud — articulation is key in interviews.');
    tips.push('Review your weakest questions and re-attempt them in the next session.');
  }

  return {
    positives: positives.slice(0, 3),
    negatives: negatives.slice(0, 4),
    tips: tips.slice(0, 2),
  };
}

