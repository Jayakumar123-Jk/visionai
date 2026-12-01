package util;
import java.util.*;

public class dijikstra {
    public static void main(String[] args) {
        int INF = 9999;
        int[][] graph = {
            {0, 4, 2, INF, INF},
            {4, 0, 1, 5, INF},
            {2, 1, 0, 8, 10},
            {INF, 5, 8, 0, 2},
            {INF, INF, 10, 2, 0}
        };

        int n = graph.length;
        int src = 0; // starting node
        int[] dist = new int[n];
        boolean[] visited = new boolean[n];

        // Initialize all distances as infinite
        Arrays.fill(dist, INF);
        dist[src] = 0;

        for (int i = 0; i < n - 1; i++) {
            // Pick the minimum distance unvisited node
            int u = -1, min = INF;
            for (int j = 0; j < n; j++) {
                if (!visited[j] && dist[j] < min) {
                    min = dist[j];
                    u = j;
                }
            }

            visited[u] = true;

            // Update distances
            for (int v = 0; v < n; v++) {
                if (!visited[v] && graph[u][v] != INF &&
                        dist[u] + graph[u][v] < dist[v]) {
                    dist[v] = dist[u] + graph[u][v];
                }
            }
        }

        System.out.println("Shortest distances from node " + src + ":");
        for (int i = 0; i < n; i++) {
            System.out.println(src + " to " + i + " = " + dist[i]);
        }
    }
}



