const fs = require('fs');
let code = fs.readFileSync('frontend/src/app/dashboard/knowledge-brain/page.tsx', 'utf-8');

const prefixKey = 'if (!canvasRef.current || graph.nodes.length === 0) return;';
const stopKey = '  }, [graph, searchTerm, selectedDomain]);';

const prefixIdx = code.indexOf(prefixKey);
let stopIdx = code.indexOf(stopKey);

if (prefixIdx === -1 || stopIdx === -1) {
  console.log('Bad indexes', prefixIdx, stopIdx);
  process.exit(1);
}

const beforeStr = code.substring(0, prefixIdx);
const afterStr = code.substring(stopIdx);

const replacement = `if (!canvasRef.current || graph.nodes.length === 0) return;
    const canvas = canvasRef.current;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const c = ctx;

    const rect = canvas.parentElement?.getBoundingClientRect();
    canvas.width = rect?.width || 800;
    canvas.height = 600;

    // Viewport / Camera Transform
    const transform = { x: 0, y: 0, k: 1 };
    let isDraggingNode = null;
    let isPanning = false;

    // Mouse positions in world space
    let cursorX = 0;
    let cursorY = 0;

    // Mouse positions in screen space
    let screenCursorX = 0;
    let screenCursorY = 0;

    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      screenCursorX = e.clientX - rect.left;
      screenCursorY = e.clientY - rect.top;
      
      cursorX = (screenCursorX - transform.x) / transform.k;
      cursorY = (screenCursorY - transform.y) / transform.k;

      if (isDraggingNode) {
        isDraggingNode.x = cursorX;
        isDraggingNode.y = cursorY;
        isDraggingNode.vx = 0;
        isDraggingNode.vy = 0;
      } else if (isPanning) {
        transform.x += e.movementX;
        transform.y += e.movementY;
      }
    };

    canvas.onmousedown = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      
      const worldX = (mx - transform.x) / transform.k;
      const worldY = (my - transform.y) / transform.k;

      let clickedNode = null;
      // Search in reverse so top nodes are clicked first
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        const r = 6 + (n.mastery || 0.5) * 10;
        if (Math.sqrt((worldX - n.x!) ** 2 + (worldY - n.y!) ** 2) < r + 10) {
          clickedNode = n;
          break;
        }
      }

      if (clickedNode) {
        isDraggingNode = clickedNode;
        setSelectedNode(clickedNode);
      } else {
        isPanning = true;
        setSelectedNode(null);
      }
    };

    canvas.onmouseup = () => {
      isDraggingNode = null;
      isPanning = false;
    };

    // prevent native drag and select on window
    window.ondragstart = () => false;

    canvas.onmouseleave = () => {
      isDraggingNode = null;
      isPanning = false;
    };

    canvas.onwheel = (e) => {
      e.preventDefault();
      const zoomIntensity = 0.003;
      const wheel = e.deltaY < 0 ? 1 : -1;
      const zoomFactor = Math.exp(wheel * zoomIntensity * Math.abs(e.deltaY));

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Limit zoom
      let newK = transform.k * zoomFactor;
      if (newK < 0.1) newK = 0.1;
      if (newK > 5) newK = 5;
      
      const actualZoomFactor = newK / transform.k;

      // Zoom around the pointer
      transform.x = mouseX - (mouseX - transform.x) * actualZoomFactor;
      transform.y = mouseY - (mouseY - transform.y) * actualZoomFactor;
      transform.k = newK;
    };

    // Filter nodes logic applied to physics simulation
    const activeNodes = graph.nodes.filter((n) => {
      if (selectedDomain && (n.domain || n.group || "General") !== selectedDomain) return false;
      if (searchTerm && !(n.concept || n.label || "").toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
    
    // We only simulate physics for activeNodes
    const nodes = activeNodes.map((n, i) => ({
      ...n,
      x: canvas.width / 2 + (Math.random() - 0.5) * 400,
      y: canvas.height / 2 + (Math.random() - 0.5) * 300,
      vx: 0, vy: 0,
    }));

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    const activeLinks = graph.links.filter(link => {
       const sid = typeof link.source === "string" ? link.source : (link.source as any).id;
       const tid = typeof link.target === "string" ? link.target : (link.target as any).id;
       return nodeMap.has(sid) && nodeMap.has(tid);
    });

    // Simple force simulation
    function tick() {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x! - nodes[i].x!;
          const dy = nodes[j].y! - nodes[i].y!;
          const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;
          const force = 3500 / (dist * dist);
          
          if (nodes[i] !== isDraggingNode) {
             nodes[i].vx! -= (dx / dist) * force;
             nodes[i].vy! -= (dy / dist) * force;
          }
          if (nodes[j] !== isDraggingNode) {
             nodes[j].vx! += (dx / dist) * force;
             nodes[j].vy! += (dy / dist) * force;
          }
        }
      }

      for (const link of activeLinks) {
        const s = nodeMap.get(typeof link.source === "string" ? link.source : (link.source as any).id);
        const t = nodeMap.get(typeof link.target === "string" ? link.target : (link.target as any).id);
        if (!s || !t) continue;
        const dx = t.x! - s.x!;
        const dy = t.y! - s.y!;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 70) * 0.015; 
        
        if (s !== isDraggingNode) {
           s.vx! += (dx / dist) * force;
           s.vy! += (dy / dist) * force;
        }
        if (t !== isDraggingNode) {
           t.vx! -= (dx / dist) * force;
           t.vy! -= (dy / dist) * force;
        }
      }

      for (const n of nodes) {
        if (n === isDraggingNode) {
           n.vx = 0; n.vy = 0;
           continue; 
        }
        n.vx! += (canvas.width / 2 - n.x!) * 0.0005;
        n.vy! += (canvas.height / 2 - n.y!) * 0.0005;
        n.vx! *= 0.85;
        n.vy! *= 0.85;
        n.x! += n.vx!;
        n.y! += n.vy!;
      }
    }

    function draw() {
      c.clearRect(0, 0, canvas.width, canvas.height);
      
      c.save();
      c.translate(transform.x, transform.y);
      c.scale(transform.k, transform.k);

      // Links
      c.strokeStyle = "rgba(100, 100, 100, 0.4)";
      c.lineWidth = 1 / transform.k; 
      for (const link of activeLinks) {
        const s = nodeMap.get(typeof link.source === "string" ? link.source : (link.source as any).id);
        const t = nodeMap.get(typeof link.target === "string" ? link.target : (link.target as any).id);
        if (!s || !t) continue;
        c.beginPath();
        c.moveTo(s.x!, s.y!);
        c.lineTo(t.x!, t.y!);
        c.stroke();
      }

      // Nodes
      for (const n of nodes) {
        const isHovered = Math.sqrt((cursorX - n.x!) ** 2 + (cursorY - n.y!) ** 2) < (4 + (n.mastery || 0.5) * 4) + 5 / transform.k;
        const isActive = n === selectedNode || isHovered;

        const radius = isActive ? 7 : (4 + (n.mastery || 0.5) * 4); 
        const domain = n.domain || n.group || "General";
        let color = isActive ? "#ffffff" : (DOMAIN_COLORS[domain] || "#525252");
        
        c.beginPath();
        c.arc(n.x!, n.y!, radius, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
        
        c.strokeStyle = isActive ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.1)";
        c.lineWidth = isActive ? 2 / transform.k : 1 / transform.k;
        c.stroke();

        if (isActive || transform.k > 1.5) {
          c.fillStyle = isActive ? "rgba(255, 255, 255, 1)" : "rgba(160, 160, 160, 0.7)";
          let scaledFont = Math.max(8, 11 / transform.k);
          c.font = (isActive ? "bold " : "") + scaledFont + "px Inter, sans-serif";
          
          c.textAlign = "center";
          let contentStr = n.concept || n.label || n.id;
          if (contentStr.length > 25 && !isActive) {
            contentStr = contentStr.substring(0, 22) + "...";
          }
          c.fillText(contentStr, n.x!, n.y! + radius + (12 / transform.k));
        }
      }
      
      c.restore();
    }

    let frame;
    function animate() {
      tick();
      draw();
      frame = requestAnimationFrame(animate);
    }
    animate();

    return () => cancelAnimationFrame(frame);
`;

fs.writeFileSync('frontend/src/app/dashboard/knowledge-brain/page.tsx', beforeStr + replacement + afterStr);
console.log('Successfully applied pan, zoom, and drag handlers!');
