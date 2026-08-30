export interface Memory {
  id: string;
  content: string;
  type: "fact" | "preference" | "goal";
}

export async function getMemories(): Promise<Memory[]> {
  try {
    const res = await fetch('/api/memories');
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function addMemory(content: string, type: Memory["type"]): Promise<Memory | null> {
  try {
    const res = await fetch('/api/memories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, type })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function deleteMemory(id: string): Promise<void> {
  try {
    await fetch(`/api/memories?id=${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error("Failed to delete memory", error);
  }
}

export async function exportMemories(): Promise<void> {
  const memories = await getMemories();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(memories, null, 2));
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute("href", dataStr);
  downloadAnchorNode.setAttribute("download", "soul_memory_export.json");
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}
