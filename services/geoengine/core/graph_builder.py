"""Build a knowledge graph from extracted entities using networkx."""

import networkx as nx


def build_knowledge_graph(entities: dict) -> nx.DiGraph:
    """Create a directed graph of geopolitical relationships.

    Nodes are nations/entities, edges are relationships with type and strength.
    """
    graph = nx.DiGraph()

    # Add nation nodes
    for nation in entities.get("nations", []):
        graph.add_node(
            nation["code"],
            name=nation["name"],
            role=nation.get("role", "middle_power"),
            type="nation",
        )

    # Add leader nodes linked to nations
    for leader in entities.get("leaders", []):
        leader_id = f"leader_{leader['name'].replace(' ', '_').lower()}"
        graph.add_node(
            leader_id,
            name=leader["name"],
            title=leader.get("title", ""),
            type="leader",
        )
        # Find the nation code for this leader
        for nation in entities.get("nations", []):
            if nation["name"] == leader.get("nation"):
                graph.add_edge(leader_id, nation["code"], type="leads", strength=100)
                break

    # Add treaty nodes
    for treaty in entities.get("treaties", []):
        treaty_id = f"treaty_{treaty['name'].replace(' ', '_').lower()}"
        graph.add_node(
            treaty_id,
            name=treaty["name"],
            status=treaty.get("status", "active"),
            type="treaty",
        )
        for party in treaty.get("parties", []):
            for nation in entities.get("nations", []):
                if nation["name"] == party or nation["code"] == party:
                    graph.add_edge(
                        nation["code"], treaty_id, type="party_to", strength=50
                    )
                    break

    # Add inter-nation relationships
    for rel in entities.get("relationships", []):
        from_code = rel.get("from", "")
        to_code = rel.get("to", "")
        if graph.has_node(from_code) and graph.has_node(to_code):
            graph.add_edge(
                from_code,
                to_code,
                type=rel.get("type", "diplomatic"),
                strength=rel.get("strength", 0),
            )

    return graph


def graph_to_summary(graph: nx.DiGraph) -> str:
    """Convert graph to a textual summary for LLM context."""
    lines = []
    nations = [
        (n, d) for n, d in graph.nodes(data=True) if d.get("type") == "nation"
    ]

    for code, data in nations:
        name = data.get("name", code)
        role = data.get("role", "unknown")
        lines.append(f"- {name} ({code}): {role}")

        # List relationships
        for _, target, edge_data in graph.edges(code, data=True):
            target_data = graph.nodes.get(target, {})
            target_name = target_data.get("name", target)
            rel_type = edge_data.get("type", "related")
            strength = edge_data.get("strength", 0)
            sentiment = "positive" if strength > 0 else "negative" if strength < 0 else "neutral"
            lines.append(f"  → {target_name}: {rel_type} ({sentiment}, {strength})")

    return "\n".join(lines)
