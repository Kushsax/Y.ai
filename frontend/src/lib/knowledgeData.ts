// ── Full Knowledge Graph Dataset ────────────────────────────────────────────
// 100 Zettelkasten notes + YouTube references derived from liked videos

export interface ZettelNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  links: string[];
  youtube_ref: string[];
  importance: number;
  understanding_level: 'low' | 'medium' | 'high';
}

export interface YouTubeRef {
  id: string;
  title: string;
  channel: string;
  duration: string;
  topic: string;
  linked_notes: string[];
  thumbnail?: string;
  videoId: string;
}

export const YOUTUBE_REFS: YouTubeRef[] = [
  {
    id: 'Y001', title: 'What is Explainable AI?', channel: 'IBM Technology',
    duration: '7:30', topic: 'xai', linked_notes: ['Z001', 'Z002'],
    thumbnail: 'https://i.ytimg.com/vi/jFHPEQi55Ko/mqdefault.jpg', videoId: 'jFHPEQi55Ko'
  },
  {
    id: 'Y002', title: 'FCFS in Disk Scheduling | OS', channel: 'Gate Smashers',
    duration: '8:44', topic: 'os', linked_notes: ['Z030', 'Z031'],
    thumbnail: 'https://i.ytimg.com/vi/yP89YlEGCqA/mqdefault.jpg', videoId: 'yP89YlEGCqA'
  },
  {
    id: 'Y003', title: 'Elimination of Useless Variables | CFG', channel: 'Perfect Computer Engineer',
    duration: '18:08', topic: 'toc', linked_notes: ['Z050', 'Z051'],
    thumbnail: 'https://i.ytimg.com/vi/Wks96AFuO1c/mqdefault.jpg', videoId: 'Wks96AFuO1c'
  },
  {
    id: 'Y004', title: 'CFG to CNF Conversion', channel: 'Perfect Computer Engineer',
    duration: '13:04', topic: 'toc', linked_notes: ['Z052', 'Z053'],
    thumbnail: 'https://i.ytimg.com/vi/crdfx2RZbaY/mqdefault.jpg', videoId: 'crdfx2RZbaY'
  },
  {
    id: 'Y005', title: 'Grammar Ambiguity | Parse Trees', channel: 'Perfect Computer Engineer',
    duration: '9:05', topic: 'toc', linked_notes: ['Z054', 'Z055'],
    thumbnail: 'https://i.ytimg.com/vi/xkyCnzDCfGw/mqdefault.jpg', videoId: 'xkyCnzDCfGw'
  },
  {
    id: 'Y006', title: 'LMD, RMD & Parse Tree Generation', channel: 'Perfect Computer Engineer',
    duration: '15:42', topic: 'toc', linked_notes: ['Z055', 'Z056'],
    thumbnail: 'https://i.ytimg.com/vi/TDoa-UEajYI/mqdefault.jpg', videoId: 'TDoa-UEajYI'
  },
  {
    id: 'Y007', title: 'Paging | Memory Management | OS', channel: 'Gate Smashers',
    duration: '22:00', topic: 'os', linked_notes: ['Z032', 'Z033'],
    thumbnail: 'https://i.ytimg.com/vi/6c-mOFZwP_8/mqdefault.jpg', videoId: '6c-mOFZwP_8'
  },
  {
    id: 'Y008', title: 'Samay Raina - Still Alive', channel: 'Samay Raina',
    duration: '1:21:01', topic: 'entertainment', linked_notes: ['Z090'],
    thumbnail: 'https://i.ytimg.com/vi/LhpZJwUboeI/mqdefault.jpg', videoId: 'LhpZJwUboeI'
  },
  {
    id: 'Y009', title: 'Answering AI Water Questions', channel: 'CarterPCs',
    duration: '0:47', topic: 'ai', linked_notes: ['Z010', 'Z015'],
    thumbnail: 'https://i.ytimg.com/vi/9xFhnSEY1vI/mqdefault.jpg', videoId: '9xFhnSEY1vI'
  },
  {
    id: 'Y010', title: 'Time to Reach Antarctica from India', channel: 'Map Flow',
    duration: '0:28', topic: 'geography', linked_notes: ['Z091'],
    thumbnail: 'https://i.ytimg.com/vi/6oq4z77W8fM/mqdefault.jpg', videoId: '6oq4z77W8fM'
  },
];

export const ZETTEL_NOTES: ZettelNote[] = [
  // ── XAI Cluster ────────────────────────────────────────────────────────────
  { id: 'Z001', title: 'What is Explainable AI', content: 'XAI focuses on making ML decisions understandable and interpretable to humans.', tags: ['xai', 'basics'], links: ['Z002', 'Z005', 'Z010'], youtube_ref: ['Y001'], importance: 0.95, understanding_level: 'medium' },
  { id: 'Z002', title: 'Black Box Problem', content: 'Complex models like deep networks lack transparency. humans cannot audit decisions.', tags: ['xai'], links: ['Z001', 'Z003'], youtube_ref: ['Y001'], importance: 0.90, understanding_level: 'low' },
  { id: 'Z003', title: 'SHAP Values', content: 'SHapley Additive exPlanations assigns contribution scores to each feature based on game theory.', tags: ['xai', 'shap'], links: ['Z002', 'Z004'], youtube_ref: ['Y001'], importance: 0.92, understanding_level: 'medium' },
  { id: 'Z004', title: 'LIME Explanation', content: 'Local Interpretable Model-agnostic Explanations approximates model locally with a simple model.', tags: ['xai'], links: ['Z003', 'Z005'], youtube_ref: [], importance: 0.85, understanding_level: 'low' },
  { id: 'Z005', title: 'Counterfactual Explanation', content: 'Minimal input changes that flip the prediction outcome — what-if explanations.', tags: ['xai'], links: ['Z001', 'Z004', 'Z006'], youtube_ref: ['Y009'], importance: 0.93, understanding_level: 'medium' },
  { id: 'Z006', title: 'Attention Mechanism in XAI', content: 'Attention weights in transformers can act as surrogate explanations for predictions.', tags: ['xai', 'deep-learning'], links: ['Z005', 'Z007'], youtube_ref: [], importance: 0.88, understanding_level: 'low' },
  { id: 'Z007', title: 'Feature Importance', content: 'Ranks input features by their contribution to model output. Global explainability method.', tags: ['xai'], links: ['Z003', 'Z006'], youtube_ref: [], importance: 0.87, understanding_level: 'medium' },
  { id: 'Z008', title: 'Concept-Based Explanations', content: 'TCAV and similar methods explain models using human-understandable concepts, not raw features.', tags: ['xai'], links: ['Z007', 'Z010'], youtube_ref: [], importance: 0.84, understanding_level: 'low' },
  { id: 'Z009', title: 'Model Distillation for XAI', content: 'Train a simple interpretable model to mimic a complex one for explanation purposes.', tags: ['xai', 'ml'], links: ['Z002', 'Z008'], youtube_ref: [], importance: 0.82, understanding_level: 'low' },
  { id: 'Z010', title: 'Explainability Layers', content: 'Three levels: Prediction (why this output), Feature (which inputs), Concept (higher-order).', tags: ['xai'], links: ['Z001', 'Z007', 'Z008'], youtube_ref: ['Y001'], importance: 0.94, understanding_level: 'medium' },

  // ── GNN Cluster ─────────────────────────────────────────────────────────────
  { id: 'Z011', title: 'Graph Neural Networks', content: 'GNNs learn representations over graph structures by aggregating neighbor information.', tags: ['gnn'], links: ['Z012', 'Z013', 'Z005'], youtube_ref: [], importance: 0.96, understanding_level: 'low' },
  { id: 'Z012', title: 'Node Embeddings', content: 'Each node is projected into a dense vector space capturing structural and feature information.', tags: ['gnn'], links: ['Z011', 'Z014'], youtube_ref: [], importance: 0.91, understanding_level: 'medium' },
  { id: 'Z013', title: 'Message Passing in GNNs', content: 'Nodes exchange messages with neighbors across multiple layers to learn rich representations.', tags: ['gnn'], links: ['Z011', 'Z015'], youtube_ref: [], importance: 0.93, understanding_level: 'low' },
  { id: 'Z014', title: 'Graph Convolutional Networks', content: 'GCN spectral convolution on graphs generalizes CNN to non-Euclidean domains.', tags: ['gnn', 'deep-learning'], links: ['Z012', 'Z013'], youtube_ref: [], importance: 0.92, understanding_level: 'low' },
  { id: 'Z015', title: 'GNNExplainer', content: 'Identifies a small subgraph and feature subset most important for a GNN prediction.', tags: ['gnn', 'xai'], links: ['Z011', 'Z005', 'Z016'], youtube_ref: ['Y009'], importance: 0.95, understanding_level: 'low' },
  { id: 'Z016', title: 'Subgraph Importance', content: 'Certain motifs and subgraphs carry disproportionate predictive signal in GNNs.', tags: ['gnn', 'xai'], links: ['Z015', 'Z017'], youtube_ref: [], importance: 0.89, understanding_level: 'low' },
  { id: 'Z017', title: 'Knowledge Graph Representaion', content: 'Entities and relations form a graph; embeddings capture latent semantic meaning.', tags: ['gnn', 'kg'], links: ['Z016', 'Z018'], youtube_ref: [], importance: 0.90, understanding_level: 'medium' },
  { id: 'Z018', title: 'Student Knowledge Graph', content: 'A graph where nodes are topics and edges are prerequisite/co-occurrence relationships.', tags: ['gnn', 'education'], links: ['Z017', 'Z019'], youtube_ref: [], importance: 0.93, understanding_level: 'low' },
  { id: 'Z019', title: 'Heterogeneous Graphs', content: 'Graphs with multiple node types (student, concept, video) and edge types.', tags: ['gnn'], links: ['Z018', 'Z020'], youtube_ref: [], importance: 0.88, understanding_level: 'low' },
  { id: 'Z020', title: 'Graph Attention Networks (GAT)', content: 'Attention mechanism assigns different importance to different neighbors during aggregation.', tags: ['gnn', 'deep-learning'], links: ['Z014', 'Z019', 'Z006'], youtube_ref: [], importance: 0.94, understanding_level: 'low' },

  // ── ML/AI Fundamentals Cluster ───────────────────────────────────────────────
  { id: 'Z021', title: 'Backpropagation', content: 'Algorithm to compute gradients of neural network loss w.r.t. weights via chain rule.', tags: ['ml', 'deep-learning'], links: ['Z022', 'Z006'], youtube_ref: [], importance: 0.90, understanding_level: 'high' },
  { id: 'Z022', title: 'Overfitting & Regularization', content: 'Overfitting occurs when model memorizes training data. L1/L2 and dropout prevent it.', tags: ['ml'], links: ['Z021', 'Z023'], youtube_ref: [], importance: 0.88, understanding_level: 'high' },
  { id: 'Z023', title: 'Cross-Validation', content: 'k-fold CV gives unbiased generalization estimate without wasting test data.', tags: ['ml'], links: ['Z022', 'Z024'], youtube_ref: [], importance: 0.85, understanding_level: 'high' },
  { id: 'Z024', title: 'Bias-Variance Tradeoff', content: 'High bias = underfitting, high variance = overfitting. Optimal model minimizes total error.', tags: ['ml'], links: ['Z022', 'Z023'], youtube_ref: [], importance: 0.92, understanding_level: 'medium' },
  { id: 'Z025', title: 'Transformer Architecture', content: 'Self-attention based architecture that processes sequences in parallel outperforms RNNs.', tags: ['ml', 'deep-learning'], links: ['Z006', 'Z026'], youtube_ref: [], importance: 0.96, understanding_level: 'medium' },
  { id: 'Z026', title: 'Large Language Models', content: 'LLMs are transformer-based models pre-trained on massive text corpora for generation.', tags: ['ml', 'llm'], links: ['Z025', 'Z027'], youtube_ref: ['Y009'], importance: 0.97, understanding_level: 'medium' },
  { id: 'Z027', title: 'Retrieval Augmented Generation', content: 'RAG combines a retriever over a knowledge base with an LLM generator for factual accuracy.', tags: ['ml', 'llm', 'kg'], links: ['Z026', 'Z017', 'Z028'], youtube_ref: [], importance: 0.95, understanding_level: 'low' },
  { id: 'Z028', title: 'Vector Databases', content: 'Store high-dimensional embeddings for fast approximate nearest-neighbor retrieval.', tags: ['ml', 'systems'], links: ['Z027', 'Z012'], youtube_ref: [], importance: 0.91, understanding_level: 'medium' },
  { id: 'Z029', title: 'Causal Inference', content: 'Goes beyond correlation to identify cause-effect relationships using interventional data.', tags: ['ml', 'xai'], links: ['Z005', 'Z010', 'Z024'], youtube_ref: [], importance: 0.93, understanding_level: 'low' },

  // ── Operating Systems Cluster ─────────────────────────────────────────────────
  { id: 'Z030', title: 'Disk Scheduling Algorithms', content: 'OS algorithms (FCFS, SSTF, SCAN) determine order of disk I/O requests to minimize seek time.', tags: ['os'], links: ['Z031', 'Z032'], youtube_ref: ['Y002'], importance: 0.88, understanding_level: 'high' },
  { id: 'Z031', title: 'FCFS Disk Scheduling', content: 'First-Come-First-Serve processes I/O requests in arrival order. Simple but inefficient.', tags: ['os'], links: ['Z030', 'Z033'], youtube_ref: ['Y002'], importance: 0.82, understanding_level: 'high' },
  { id: 'Z032', title: 'Paging in OS', content: 'Divides physical memory into fixed frames; virtual pages map to frames via a page table.', tags: ['os', 'memory'], links: ['Z033', 'Z034'], youtube_ref: ['Y007'], importance: 0.90, understanding_level: 'medium' },
  { id: 'Z033', title: 'Page Table', content: 'Data structure mapping virtual page numbers to physical frame addresses.', tags: ['os', 'memory'], links: ['Z032', 'Z035'], youtube_ref: ['Y007'], importance: 0.88, understanding_level: 'medium' },
  { id: 'Z034', title: 'Virtual Memory', content: 'Allows processes to use more memory than physically available via demand paging.', tags: ['os', 'memory'], links: ['Z032', 'Z036'], youtube_ref: [], importance: 0.91, understanding_level: 'low' },
  { id: 'Z035', title: 'TLB - Translation Lookaside Buffer', content: 'Cache for page table entries enabling fast virtual-to-physical address translation.', tags: ['os', 'memory'], links: ['Z033', 'Z034'], youtube_ref: [], importance: 0.85, understanding_level: 'low' },
  { id: 'Z036', title: 'Process Scheduling', content: 'OS scheduler decides which process runs next using algorithms like Round Robin, SJF.', tags: ['os'], links: ['Z030', 'Z037'], youtube_ref: [], importance: 0.89, understanding_level: 'medium' },
  { id: 'Z037', title: 'Semaphores & Mutex', content: 'Synchronization primitives to prevent race conditions in concurrent programs.', tags: ['os', 'concurrency'], links: ['Z036', 'Z038'], youtube_ref: [], importance: 0.87, understanding_level: 'medium' },
  { id: 'Z038', title: 'Deadlock Conditions', content: 'Coffman conditions: mutual exclusion, hold & wait, no preemption, circular wait.', tags: ['os', 'concurrency'], links: ['Z037'], youtube_ref: [], importance: 0.86, understanding_level: 'medium' },
  { id: 'Z039', title: 'File System Internals', content: 'Inodes, directory trees, and allocation strategies (contiguous, linked, indexed).', tags: ['os'], links: ['Z036'], youtube_ref: [], importance: 0.82, understanding_level: 'low' },

  // ── Theory of Computation Cluster ─────────────────────────────────────────────
  { id: 'Z050', title: 'Context-Free Grammars', content: 'CFG defines languages via production rules. More powerful than regular grammars.', tags: ['toc'], links: ['Z051', 'Z052', 'Z054'], youtube_ref: ['Y003'], importance: 0.91, understanding_level: 'medium' },
  { id: 'Z051', title: 'Useless Symbols in CFG', content: 'Non-generating (cannot derive terminaals) and unreachable symbols are useless in a grammar.', tags: ['toc'], links: ['Z050', 'Z053'], youtube_ref: ['Y003'], importance: 0.84, understanding_level: 'medium' },
  { id: 'Z052', title: 'Chomsky Normal Form', content: 'CNF restricts productions to A→BC or A→a. Every CFG can be converted to CNF.', tags: ['toc'], links: ['Z050', 'Z051', 'Z053'], youtube_ref: ['Y004'], importance: 0.87, understanding_level: 'medium' },
  { id: 'Z053', title: 'CYK Parsing Algorithm', content: 'Dynamic programming algorithm that parses strings in O(n³) given grammar in CNF.', tags: ['toc'], links: ['Z052', 'Z054'], youtube_ref: ['Y004'], importance: 0.86, understanding_level: 'low' },
  { id: 'Z054', title: 'Ambiguous Grammars', content: 'A grammar is ambiguous if some string has more than one parse tree (leftmost derivation).', tags: ['toc'], links: ['Z050', 'Z055'], youtube_ref: ['Y005'], importance: 0.88, understanding_level: 'medium' },
  { id: 'Z055', title: 'Parse Trees & Derivations', content: 'LMD and RMD give unique leftmost/rightmost derivation sequences for unambiguous grammars.', tags: ['toc'], links: ['Z054', 'Z056'], youtube_ref: ['Y005', 'Y006'], importance: 0.85, understanding_level: 'high' },
  { id: 'Z056', title: 'Pushdown Automata', content: 'PDA extends NFA with a stack. Recognizes exactly context-free languages.', tags: ['toc'], links: ['Z050', 'Z055'], youtube_ref: ['Y006'], importance: 0.89, understanding_level: 'low' },
  { id: 'Z057', title: 'Regular Expressions & DFA', content: 'Regex describes regular languages; DFA accepts exactly those strings.', tags: ['toc'], links: ['Z050', 'Z056'], youtube_ref: [], importance: 0.92, understanding_level: 'high' },
  { id: 'Z058', title: 'Pumping Lemma', content: 'Proves a language is not regular/CFL by finding strings that violate the pumping property.', tags: ['toc'], links: ['Z057', 'Z056'], youtube_ref: [], importance: 0.87, understanding_level: 'medium' },
  { id: 'Z059', title: 'Turing Machines', content: 'Unlimited tape computational model — recognizes recursively enumerable languages.', tags: ['toc'], links: ['Z056', 'Z060'], youtube_ref: [], importance: 0.94, understanding_level: 'medium' },
  { id: 'Z060', title: 'Halting Problem', content: 'Undecidable: no algorithm can determine if an arbitrary TM halts on a given input.', tags: ['toc'], links: ['Z059'], youtube_ref: [], importance: 0.93, understanding_level: 'medium' },

  // ── Learning Science & Education ─────────────────────────────────────────────
  { id: 'Z070', title: 'Spaced Repetition', content: 'Review material at increasing intervals based on memory retention curves (Ebbinghaus).', tags: ['education', 'learning'], links: ['Z071', 'Z072'], youtube_ref: [], importance: 0.94, understanding_level: 'high' },
  { id: 'Z071', title: 'Active Recall', content: 'Retrieving information from memory is more effective than passive re-reading.', tags: ['education', 'learning'], links: ['Z070', 'Z073'], youtube_ref: [], importance: 0.92, understanding_level: 'high' },
  { id: 'Z072', title: 'Zettelkasten Method', content: 'Atomic notes with bidirectional links form an external knowledge graph (Luhmann).', tags: ['education', 'learning', 'kg'], links: ['Z070', 'Z074', 'Z017'], youtube_ref: [], importance: 0.96, understanding_level: 'high' },
  { id: 'Z073', title: 'Bloom\'s Taxonomy', content: 'Hierarchy of cognition: remember, understand, apply, analyze, evaluate, create.', tags: ['education'], links: ['Z071', 'Z075'], youtube_ref: [], importance: 0.88, understanding_level: 'medium' },
  { id: 'Z074', title: 'Interleaving Practice', content: 'Mixing topics during study improves discrimination and long-term retention vs blocked practice.', tags: ['education', 'learning'], links: ['Z070', 'Z073'], youtube_ref: [], importance: 0.87, understanding_level: 'medium' },
  { id: 'Z075', title: 'Knowledge Graph for Learning', content: 'Representing curriculum as a knowledge graph enables adaptive personalized learning paths.', tags: ['education', 'kg', 'gnn'], links: ['Z018', 'Z072', 'Z076'], youtube_ref: [], importance: 0.97, understanding_level: 'medium' },
  { id: 'Z076', title: 'Learning Path Optimization', content: 'Compute optimal traversal of knowledge graph considering dependencies and learner state.', tags: ['education', 'gnn'], links: ['Z075', 'Z018', 'Z013'], youtube_ref: [], importance: 0.95, understanding_level: 'low' },
  { id: 'Z077', title: 'Forgetting Curve', content: 'Ebbinghaus curve shows exponential decay of memory; repeated review resets the curve.', tags: ['learning', 'education'], links: ['Z070', 'Z071'], youtube_ref: [], importance: 0.90, understanding_level: 'high' },
  { id: 'Z078', title: 'Metacognition', content: 'Awareness and regulation of one\'s own learning process. Critical for effective self-study.', tags: ['learning'], links: ['Z073', 'Z077'], youtube_ref: [], importance: 0.86, understanding_level: 'medium' },
  { id: 'Z079', title: 'Adaptive Learning Systems', content: 'AI-powered systems that adjust content difficulty and sequence based on learner performance.', tags: ['education', 'ml', 'gnn'], links: ['Z075', 'Z076', 'Z026'], youtube_ref: ['Y009'], importance: 0.96, understanding_level: 'low' },

  // ── Systems & Software Cluster ────────────────────────────────────────────────
  { id: 'Z080', title: 'Microservices Architecture', content: 'Decompose monolith into small, independently deployable services communicating via APIs.', tags: ['systems'], links: ['Z081', 'Z082'], youtube_ref: [], importance: 0.88, understanding_level: 'medium' },
  { id: 'Z081', title: 'Docker & Containerization', content: 'Package apps and dependencies into lightweight, portable containers.', tags: ['systems', 'devops'], links: ['Z080', 'Z083'], youtube_ref: [], importance: 0.90, understanding_level: 'high' },
  { id: 'Z082', title: 'REST vs GraphQL', content: 'REST uses fixed endpoints; GraphQL lets clients specify exactly what data they need.', tags: ['systems'], links: ['Z080', 'Z084'], youtube_ref: [], importance: 0.85, understanding_level: 'high' },
  { id: 'Z083', title: 'CI/CD Pipelines', content: 'Automate build, test, and deployment to enable rapid, reliable software delivery.', tags: ['systems', 'devops'], links: ['Z081', 'Z082'], youtube_ref: [], importance: 0.87, understanding_level: 'medium' },
  { id: 'Z084', title: 'Database Indexing', content: 'B-tree and hash indexes speed up queries at the cost of write overhead and storage.', tags: ['systems', 'db'], links: ['Z082', 'Z028'], youtube_ref: [], importance: 0.89, understanding_level: 'medium' },
  { id: 'Z085', title: 'CAP Theorem', content: 'Distributed systems can guarantee at most 2 of: Consistency, Availability, Partition tolerance.', tags: ['systems', 'distributed'], links: ['Z084', 'Z086'], youtube_ref: [], importance: 0.91, understanding_level: 'medium' },
  { id: 'Z086', title: 'Consensus Algorithms', content: 'Raft and Paxos achieve agreement among distributed nodes despite failures.', tags: ['systems', 'distributed'], links: ['Z085'], youtube_ref: [], importance: 0.88, understanding_level: 'low' },

  // ── Miscellaneous / Freeform ───────────────────────────────────────────────────
  { id: 'Z090', title: 'Samay Raina - Still Alive Special', content: "Watched comedy special. Key joke: adversity as fuel for creativity.", tags: ['entertainment'], links: ['Z078'], youtube_ref: ['Y008'], importance: 0.60, understanding_level: 'high' },
  { id: 'Z091', title: 'India to Antarctica Distance', content: '~14,000 km via air. Interesting geography short for map visualization projects.', tags: ['geography'], links: [], youtube_ref: ['Y010'], importance: 0.50, understanding_level: 'high' },
  { id: 'Z092', title: 'Stop That - Govinda Song', content: 'Bollywood 90s classic from Gambler. Data point: music classification in ML.', tags: ['entertainment', 'ml'], links: ['Z093'], youtube_ref: [], importance: 0.55, understanding_level: 'high' },
  { id: 'Z093', title: 'Music Genre Classification', content: 'Apply CNNs to mel-spectrograms to automatically classify audio by genre.', tags: ['ml', 'audio'], links: ['Z021', 'Z092'], youtube_ref: [], importance: 0.80, understanding_level: 'low' },
  { id: 'Z094', title: 'Reinforcement Learning Basics', content: 'Agent learns policy by maximizing cumulative reward through environment interactions.', tags: ['ml'], links: ['Z026', 'Z079'], youtube_ref: [], importance: 0.92, understanding_level: 'low' },
  { id: 'Z095', title: 'Multi-Task Learning', content: 'Train a single model on multiple related tasks sharing representations to improve generalization.', tags: ['ml', 'deep-learning'], links: ['Z021', 'Z022'], youtube_ref: [], importance: 0.89, understanding_level: 'low' },
  { id: 'Z096', title: 'Federated Learning', content: 'Train models on decentralized data without sharing raw data. Privacy-preserving ML.', tags: ['ml', 'systems'], links: ['Z095', 'Z085'], youtube_ref: [], importance: 0.91, understanding_level: 'low' },
  { id: 'Z097', title: 'Data Augmentation', content: 'Artificially expands training dataset via transformations (flip, crop, mixup) to improve robustness.', tags: ['ml'], links: ['Z022', 'Z021'], youtube_ref: [], importance: 0.86, understanding_level: 'high' },
  { id: 'Z098', title: 'Embeddings in NLP', content: 'Word2Vec, GloVe, BERT embeddings capture semantic similarity in vector space.', tags: ['ml', 'llm'], links: ['Z025', 'Z028'], youtube_ref: [], importance: 0.93, understanding_level: 'medium' },
  { id: 'Z099', title: 'Self-Supervised Learning', content: 'Models learn representations from unlabeled data via pretext tasks (masking, contrastive).', tags: ['ml'], links: ['Z026', 'Z098'], youtube_ref: [], importance: 0.94, understanding_level: 'low' },
  { id: 'Z100', title: 'Learning Path Recommendation', content: 'Using GNNs and RL to recommend next-best concept for a learner in real-time.', tags: ['gnn', 'education', 'ml'], links: ['Z076', 'Z094', 'Z079'], youtube_ref: [], importance: 0.98, understanding_level: 'low' },
];

// Derived categories for coloring
export const TAG_COLORS: Record<string, string> = {
  xai: '#3B82F6',         // blue
  gnn: '#8B5CF6',         // purple
  toc: '#EC4899',         // pink
  os: '#14B8A6',          // teal
  ml: '#6366F1',          // indigo
  'deep-learning': '#A855F7', // violet
  education: '#22C55E',   // green
  learning: '#10B981',    // emerald
  kg: '#F59E0B',          // amber
  llm: '#7C3AED',         // violet-700
  systems: '#64748B',     // slate
  devops: '#84CC16',      // lime
  db: '#06B6D4',          // cyan
  distributed: '#EF4444', // red
  entertainment: '#F97316', // orange
  geography: '#0EA5E9',   // sky
  audio: '#D946EF',       // fuchsia
  basics: '#3B82F6',      // blue
  concurrency: '#EF4444', // red
  memory: '#14B8A6',      // teal
};

export function getNodeColor(node: ZettelNote | YouTubeRef): string {
  if ('videoId' in node) return '#22D3EE'; // cyan for YouTube
  const mainTag = (node as ZettelNote).tags[0];
  return TAG_COLORS[mainTag] || '#9CA3AF';
}

export const SAMPLE_LEARNING_PATH = ['Z001', 'Z010', 'Z005', 'Z011', 'Z015', 'Z018', 'Z075', 'Z076', 'Z100'];
