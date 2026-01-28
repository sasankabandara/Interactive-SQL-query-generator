import { useState, useRef, useCallback } from 'react';
import './VennDiagram.css';

interface Circle {
    id: string;
    cx: number;
    cy: number;
    r: number;
    fill: string;
}

interface DrawingPath {
    id: string;
    points: [number, number][];
}

const randomColor = (): string => {
    return `hsl(${Math.random() * 360}, 70%, 60%)`;
};

const VennDiagram: React.FC = () => {
    const [circles, setCircles] = useState<Circle[]>([]);
    const [circleCount, setCircleCount] = useState(0);
    const [drawMode, setDrawMode] = useState(false);
    const [drawings, setDrawings] = useState<DrawingPath[]>([]);
    const [currentPath, setCurrentPath] = useState<DrawingPath | null>(null);
    const [info, setInfo] = useState('Ready');
    const [sql, setSql] = useState('SQL will appear here');

    const svgRef = useRef<SVGSVGElement>(null);
    const draggingRef = useRef<string | null>(null);
    const offsetRef = useRef({ x: 0, y: 0 });
    const drawingRef = useRef(false);

    // Add circle
    const handleAddCircle = useCallback(() => {
        const newCircle: Circle = {
            id: String.fromCharCode(65 + circleCount),
            cx: 220 + circleCount * 60,
            cy: 220,
            r: 90,
            fill: randomColor(),
        };
        setCircles(prev => [...prev, newCircle]);
        setCircleCount(prev => prev + 1);
    }, [circleCount]);

    // Toggle drawing mode
    const toggleDrawMode = useCallback(() => {
        setDrawMode(prev => !prev);
    }, []);

    // Clear drawings
    const clearDrawings = useCallback(() => {
        setDrawings([]);
        setCurrentPath(null);
        setInfo('Drawings cleared');
        setSql('');
    }, []);

    // Get mouse position relative to SVG
    const getMousePosition = useCallback((e: React.MouseEvent<SVGSVGElement>): [number, number] => {
        const svg = svgRef.current;
        if (!svg) return [0, 0];
        const rect = svg.getBoundingClientRect();
        return [e.clientX - rect.left, e.clientY - rect.top];
    }, []);

    // Start dragging circle
    const handleCircleMouseDown = useCallback((e: React.MouseEvent<SVGCircleElement>, circleId: string) => {
        if (drawMode) return;
        e.stopPropagation();

        const circle = circles.find(c => c.id === circleId);
        if (!circle) return;

        draggingRef.current = circleId;
        const [x, y] = getMousePosition(e as unknown as React.MouseEvent<SVGSVGElement>);
        offsetRef.current = {
            x: x - circle.cx,
            y: y - circle.cy,
        };
    }, [drawMode, circles, getMousePosition]);

    // Handle mouse move on SVG
    const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
        const [x, y] = getMousePosition(e);

        // Handle dragging
        if (draggingRef.current && !drawMode) {
            setCircles(prev =>
                prev.map(c =>
                    c.id === draggingRef.current
                        ? { ...c, cx: x - offsetRef.current.x, cy: y - offsetRef.current.y }
                        : c
                )
            );
        }

        // Handle drawing
        if (drawingRef.current && drawMode && currentPath) {
            setCurrentPath(prev =>
                prev ? { ...prev, points: [...prev.points, [x, y]] } : prev
            );
        }
    }, [drawMode, getMousePosition, currentPath]);

    // Check if a point is inside a circle
    const isPointInsideCircle = (x: number, y: number, circle: Circle): boolean => {
        const dx = x - circle.cx;
        const dy = y - circle.cy;
        return Math.sqrt(dx * dx + dy * dy) <= circle.r;
    };

    // Handle mouse up on SVG
    const handleMouseUp = useCallback(() => {
        draggingRef.current = null;

        if (drawingRef.current && drawMode && currentPath) {
            drawingRef.current = false;

            // Detect which circles were touched and if any point was in intersection
            const touchedCircles = new Set<string>();
            let touchedIntersection = false;

            currentPath.points.forEach(([x, y]) => {
                // Find all circles this point is inside
                const insideCircles = circles.filter(c => isPointInsideCircle(x, y, c));

                // Add touched circles to the set
                insideCircles.forEach(c => touchedCircles.add(c.id));

                // Check if this point is inside 2+ circles (intersection)
                if (insideCircles.length >= 2) {
                    touchedIntersection = true;
                }
            });

            const names = Array.from(touchedCircles);

            // Update info based on detection
            if (names.length === 0) {
                setInfo('Line touched no circles');
            } else if (names.length === 1) {
                setInfo(`Touched: ${names[0]}`);
            } else if (touchedIntersection) {
                setInfo(`Intersection: ${names.join(' ∩ ')}`);
            } else {
                setInfo(`Cross Join: ${names.join(' × ')}`);
            }

            // Generate SQL based on detection
            let generatedSql = '';
            if (names.length === 0) {
                generatedSql = 'SELECT *\nFROM table;';
            } else if (names.length === 1) {
                generatedSql = `SELECT *\nFROM table\nWHERE ${names[0]} = TRUE;`;
            } else if (touchedIntersection) {
                generatedSql = `SELECT *\nFROM table\nWHERE ${names.map(n => n + '=TRUE').join(' AND ')};`;
            } else {
                // Cross join example (simplified)
                generatedSql = `SELECT *\nFROM ${names.join(' CROSS JOIN ')};`;
            }
            setSql(generatedSql);

            // Save the completed path
            setDrawings(prev => [...prev, currentPath]);
            setCurrentPath(null);
        }
    }, [drawMode, circles, currentPath]);

    // Handle mouse down on SVG (for drawing)
    const handleSvgMouseDown = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
        if (!drawMode) return;

        drawingRef.current = true;
        const [x, y] = getMousePosition(e);

        setCurrentPath({
            id: `path-${Date.now()}`,
            points: [[x, y]],
        });
    }, [drawMode, getMousePosition]);

    // Generate path d attribute
    const getPathD = (points: [number, number][]): string => {
        return points
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
            .join(' ');
    };

    return (
        <div className="venn-container">
            <div className="controls">
                <button onClick={handleAddCircle}>➕ Add Circle</button>
                <button onClick={toggleDrawMode} className={drawMode ? 'active' : ''}>
                    ✏️ Drawing: {drawMode ? 'ON' : 'OFF'}
                </button>
                <button onClick={clearDrawings}>🧹 Clear Drawings</button>
            </div>

            <svg
                ref={svgRef}
                width={700}
                height={450}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onMouseDown={handleSvgMouseDown}
            >
                {/* Circles */}
                {circles.map(circle => (
                    <circle
                        key={circle.id}
                        cx={circle.cx}
                        cy={circle.cy}
                        r={circle.r}
                        fill={circle.fill}
                        className="venn-circle"
                        onMouseDown={e => handleCircleMouseDown(e, circle.id)}
                        style={{ cursor: drawMode ? 'crosshair' : 'grab' }}
                    />
                ))}

                {/* Completed drawings */}
                {drawings.map(drawing => (
                    <path
                        key={drawing.id}
                        d={getPathD(drawing.points)}
                        className="drawing-path"
                    />
                ))}

                {/* Current drawing */}
                {currentPath && (
                    <path
                        d={getPathD(currentPath.points)}
                        className="drawing-path"
                    />
                )}
            </svg>

            <div className="info">{info}</div>
            <div className="sql-box">{sql}</div>
        </div>
    );
};

export default VennDiagram;
