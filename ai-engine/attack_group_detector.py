
import networkx as nx


def detect_attack_groups(analysis_results):

    suspicious_events = [
        event for event in analysis_results
        if event.get("threat_type") != "No Known Threat Detected"
        and event.get("source_ip")
    ]

    graph = nx.Graph()

    for index, event in enumerate(suspicious_events):

        event_id = event.get("event_id", f"event_{index + 1}")

        graph.add_node(
            event_id,
            source_ip=event["source_ip"],
            threat_type=event.get("threat_type", "Unknown"),
            severity=event.get("severity", "Low"),
            failed_logins=int(event.get("failed_logins", 0) or 0)
        )

    for i in range(len(suspicious_events)):
        for j in range(i + 1, len(suspicious_events)):

            event1 = suspicious_events[i]
            event2 = suspicious_events[j]

            if event1.get("source_ip") == event2.get("source_ip"):

                id1 = event1.get("event_id", f"event_{i + 1}")
                id2 = event2.get("event_id", f"event_{j + 1}")

                graph.add_edge(id1, id2)

    groups = list(nx.connected_components(graph))

    severity_rank = {
        "Low": 1,
        "Medium": 2,
        "High": 3,
        "Critical": 4
    }

    attack_groups = []

    for group_number, group in enumerate(groups, start=1):

        if len(group) <= 1:
            continue

        events = [graph.nodes[event_id] for event_id in group]

        highest_severity = max(
            events,
            key=lambda event: severity_rank.get(
                event["severity"], 0
            )
        )["severity"]

        total_failed_logins = sum(
            event["failed_logins"] for event in events
        )

        severity_score = severity_rank[highest_severity] * 15
        event_score = min(len(group) * 10, 30)
        login_score = min(total_failed_logins, 40)

        risk_score = min(
            severity_score + event_score + login_score,
            100
        )

        if risk_score >= 80:
            risk_level = "Critical"
        elif risk_score >= 60:
            risk_level = "High"
        elif risk_score >= 30:
            risk_level = "Medium"
        else:
            risk_level = "Low"

        attack_groups.append({
            "group_id": group_number,
            "source_ip": events[0]["source_ip"],
            "total_events": len(group),
            "highest_severity": highest_severity,
            "total_failed_logins": total_failed_logins,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "related_events": sorted(group)
        })

    return attack_groups