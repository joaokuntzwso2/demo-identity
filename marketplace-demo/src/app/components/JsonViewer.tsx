export function JsonViewer({ data }: { data: any }) {
  return (
    <div className="jsonViewer">
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}