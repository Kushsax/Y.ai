import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { title, url, favIconUrl, role } = body;

    // 1. Basic Validation
    if (!title || !url) {
      return NextResponse.json({ error: 'Missing title or url' }, { status: 400 });
    }

    // 2. Auth Check (Simplified for local setup)
    if (!role) {
      return NextResponse.json({ error: 'Authentication Required. Please login to the Y.AI dashboard.' }, { status: 401 });
    }

    const dataPath = path.resolve(process.cwd(), 'public/youtube_graph.json');
    let graphRaw = '';
    
    try {
       graphRaw = fs.readFileSync(dataPath, 'utf-8');
    } catch(e) {
       return NextResponse.json({ error: 'Knowledge Graph not found' }, { status: 404 });
    }

    let graph;
    try {
      graph = JSON.parse(graphRaw);
    } catch (parseErr) {
      return NextResponse.json({ error: 'Corrupted Knowledge Graph. Please contact support.' }, { status: 500 });
    }
    
    // Categorize
    let domain = "General";
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("react") || lowerTitle.includes("javascript") || lowerTitle.includes("web") || lowerTitle.includes("css") || lowerTitle.includes("html") || lowerTitle.includes("frontend")) {
       domain = "WebDev";
    } else if (lowerTitle.includes("python") || lowerTitle.includes("machine learning") || lowerTitle.includes("ai") || lowerTitle.includes("algo")) {
       domain = "Computer Science";
    } else if (lowerTitle.includes("math") || lowerTitle.includes("calculus") || lowerTitle.includes("algebra")) {
       domain = "Mathematics";
    }

    const newNodeId = `blog_${Date.now()}`;
    const newNode = {
      id: newNodeId,
      concept: title,
      domain: domain,
      mastery: 0.1 + Math.random() * 0.4, 
      type: "blog",
      url: url,
      channel: new URL(url).hostname,
      thumbnail: favIconUrl || null,
      recordedBy: role // Tracking who recorded it
    };

    if (!graph.nodes) graph.nodes = [];
    graph.nodes.push(newNode);

    if (!graph.links) graph.links = [];
    
    // Link to existing nodes in same domain to maintain graph structure
    const sameDomainNodes = (graph.nodes || []).filter((n: any) => n.domain === domain && n.id !== newNodeId);
    
    if (sameDomainNodes.length > 0) {
       const targetNode = sameDomainNodes[Math.floor(Math.random() * sameDomainNodes.length)];
       graph.links.push({
         source: newNodeId,
         target: typeof targetNode === "string" ? targetNode : targetNode.id,
         weight: 0.5 + Math.random() * 0.5
       });
    }

    fs.writeFileSync(dataPath, JSON.stringify(graph, null, 2), 'utf-8');

    const response = NextResponse.json({ success: true, node: newNode });
    
    // Support CORS for the extension
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
    
    return response;

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function OPTIONS() {
  const response = new NextResponse(null, { status: 204 });
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  return response;
}
