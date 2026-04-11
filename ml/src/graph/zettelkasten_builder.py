import networkx as nx
import pandas as pd
import json

class ZettelkastenBuilder:
    def __init__(self):
        self.graph = nx.Graph()

    def build_from_topics(self, df: pd.DataFrame):
        """
        Creates a knowledge graph where:
        - Clusters/Topics are 'Group' Nodes.
        - YouTube Videos are 'Item' Nodes.
        - Edges connect items to their topics.
        """
        for _, row in df.iterrows():
            topic_id = row.get("topic_id", -1)
            if topic_id == -1: continue # Skip outlier noise
            
            topic_node = f"Topic_{topic_id}"
            video_node = row["id"] if "id" in row else row["title"]
            
            # Create Topic Node
            if not self.graph.has_node(topic_node):
                self.graph.add_node(topic_node, type="topic", title=topic_node, group=topic_id, val=15)
                
            # Create Video Node
            self.graph.add_node(video_node, type="video", title=row["title"], group=topic_id, val=5)
            
            # Edge connects video to its thematic topic
            self.graph.add_edge(topic_node, video_node)
            
    def export_force_graph_json(self, output_path="graph_output.json"):
        """Exports the graph natively for react-force-graph-2d format."""
        nodes = []
        for n, attributes in self.graph.nodes(data=True):
            nodes.append({
                "id": n,
                "name": attributes.get("title", str(n)),
                "group": attributes.get("group", 0),
                "val": attributes.get("val", 5),
                "type": attributes.get("type", "video")
            })
            
        links = []
        for src, dst in self.graph.edges():
            links.append({"source": src, "target": dst})
            
        data = {"nodes": nodes, "links": links}
        
        with open(output_path, "w") as f:
            json.dump(data, f)
        print(f"Exported Knowledge Graph to {output_path}")
