package util;

import java.util.ArrayList;
import java.util.List;

public class WeightedGraph {
    private List<GraphEdge>[] vertices;

    public WeightedGraph(int numVertices) {
        vertices = new List[numVertices];
        for (int i = 0; i < numVertices; i++) {
            vertices[i] = new ArrayList<>();
        }
    }

    public void addUndirectedEdge(int source, int destination, int weight) {
        vertices[source].add(new GraphEdge(source, destination, weight));
        vertices[destination].add(new GraphEdge(destination, source, weight));
    }

    public List<GraphEdge>[] getVertices() {
        return vertices;
    }
}
