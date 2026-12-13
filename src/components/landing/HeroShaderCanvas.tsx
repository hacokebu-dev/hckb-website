import { useEffect, useRef, type RefObject } from 'react';
import { colorFragmentSource, colorVertexSource, flowFragmentSource, flowVertexSource } from './heroShaderSource';
import desktopPoster from './hero-shader-poster.webp';
import mobilePoster from './hero-shader-poster-mobile.webp';

const MAX_RENDER_PIXELS = 950_000;
const COLOR_HEIGHT = 160;
const GRID_COLUMNS = 64;
const GRID_ROWS = 40;

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create the hero shader program.');

  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Unable to create a hero shader.');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      const compiled = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
      if (compiled) gl.attachShader(program, shader);
      const log = compiled ? '' : gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      if (!compiled) throw new Error(log || 'Unable to compile the hero shader.');
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Unable to link the hero shader.');
    }
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  }
}

function createFlowGrid() {
  const positions = new Float32Array((GRID_COLUMNS + 1) * (GRID_ROWS + 1) * 2);
  const indices = new Uint16Array(GRID_COLUMNS * GRID_ROWS * 6);
  let vertex = 0;
  let triangle = 0;
  for (let y = 0; y <= GRID_ROWS; y++) {
    for (let x = 0; x <= GRID_COLUMNS; x++) {
      positions[vertex++] = x / GRID_COLUMNS * 2 - 1;
      positions[vertex++] = y / GRID_ROWS * 2 - 1;
      if (x === GRID_COLUMNS || y === GRID_ROWS) continue;
      const bottomLeft = y * (GRID_COLUMNS + 1) + x;
      const topLeft = bottomLeft + GRID_COLUMNS + 1;
      indices.set([bottomLeft, bottomLeft + 1, topLeft, topLeft, bottomLeft + 1, topLeft + 1], triangle);
      triangle += 6;
    }
  }
  return { positions, indices };
}

function mountShader(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, navbarCanvas: HTMLCanvasElement | null) {
  const colorProgram = createProgram(gl, colorVertexSource, colorFragmentSource);
  let flowProgram: WebGLProgram;
  try {
    flowProgram = createProgram(gl, flowVertexSource, flowFragmentSource);
  } catch (error) {
    gl.deleteProgram(colorProgram);
    throw error;
  }

  const colorArray = gl.createVertexArray();
  const flowArray = gl.createVertexArray();
  const colorBuffer = gl.createBuffer();
  const flowBuffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  const grid = createFlowGrid();

  gl.bindVertexArray(colorArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const colorPosition = gl.getAttribLocation(colorProgram, 'aPosition');
  gl.enableVertexAttribArray(colorPosition);
  gl.vertexAttribPointer(colorPosition, 2, gl.FLOAT, false, 0, 0);

  gl.bindVertexArray(flowArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, flowBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, grid.positions, gl.STATIC_DRAW);
  const flowPosition = gl.getAttribLocation(flowProgram, 'aPosition');
  gl.enableVertexAttribArray(flowPosition);
  gl.vertexAttribPointer(flowPosition, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grid.indices, gl.STATIC_DRAW);

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.useProgram(flowProgram);
  gl.uniform1i(gl.getUniformLocation(flowProgram, 'uColor'), 0);

  const colorAspect = gl.getUniformLocation(colorProgram, 'uAspect');
  const colorSeconds = gl.getUniformLocation(colorProgram, 'uSeconds');
  const colorPointer = gl.getUniformLocation(colorProgram, 'uPointer');
  const flowAspect = gl.getUniformLocation(flowProgram, 'uAspect');
  const flowSeconds = gl.getUniformLocation(flowProgram, 'uSeconds');
  const flowVerticalSpan = gl.getUniformLocation(flowProgram, 'uVerticalSpan');
  const navbarContext = navbarCanvas?.getContext('2d');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let destination: 'hero' | 'navbar' | null = 'hero';
  let frame = 0;
  let previousTime: number | undefined;
  let seconds = 0;
  let aspect = 1;
  let colorWidth = 0;
  let verticalSpan = 1;
  const pointer = { x: 0.5, y: 0.5 };
  const target = { ...pointer };

  const render = (now: number) => {
    frame = 0;
    const delta = previousTime === undefined ? 0 : Math.min(now - previousTime, 50);
    previousTime = now;
    if (!motion.matches) seconds += delta / 1000;
    const follow = 1 - Math.exp(-delta / 170);
    pointer.x += (target.x - pointer.x) * follow;
    pointer.y += (target.y - pointer.y) * follow;

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, colorWidth, COLOR_HEIGHT);
    gl.useProgram(colorProgram);
    gl.uniform1f(colorAspect, aspect);
    gl.uniform1f(colorSeconds, seconds);
    gl.uniform2f(colorPointer, pointer.x, pointer.y);
    gl.bindVertexArray(colorArray);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(flowProgram);
    gl.uniform1f(flowAspect, aspect);
    gl.uniform1f(flowSeconds, seconds);
    gl.uniform1f(flowVerticalSpan, verticalSpan);
    gl.bindVertexArray(flowArray);
    gl.drawElements(gl.TRIANGLES, grid.indices.length, gl.UNSIGNED_SHORT, 0);
    canvas.dataset.ready = 'true';

    if (destination === 'navbar' && navbarCanvas && navbarContext) {
      // Resize and draw together so changing the header height never exposes an empty canvas.
      if (navbarCanvas.width !== canvas.width) navbarCanvas.width = canvas.width;
      if (navbarCanvas.height !== canvas.height) navbarCanvas.height = canvas.height;
      navbarContext.drawImage(canvas, 0, 0);
      navbarCanvas.dataset.active = 'true';
    }

    if (destination && !document.hidden && !motion.matches) frame = requestAnimationFrame(render);
  };

  const syncPlayback = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = undefined;
    if (destination && colorWidth && !document.hidden && !gl.isContextLost()) frame = requestAnimationFrame(render);
  };

  const resize = () => {
    const { clientWidth: heroWidth, clientHeight: heroHeight } = canvas;
    if (!heroWidth || !heroHeight) return;
    const output = destination === 'navbar' && navbarCanvas ? navbarCanvas : canvas;
    const { clientWidth: width, clientHeight: height } = output;
    if (!width || !height) return;
    aspect = heroWidth / heroHeight;
    verticalSpan = Math.min(1, height / heroHeight);
    const scale = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_RENDER_PIXELS / (width * height)));
    const pixelWidth = Math.max(1, Math.round(width * scale));
    const pixelHeight = Math.max(1, Math.round(height * scale));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const nextColorWidth = Math.max(1, Math.min(450, Math.round(COLOR_HEIGHT * aspect)));
    if (nextColorWidth !== colorWidth) {
      colorWidth = nextColorWidth;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, colorWidth, COLOR_HEIGHT, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    syncPlayback();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || motion.matches) return;
    const bounds = canvas.getBoundingClientRect();
    target.x = (event.clientX - bounds.left) / bounds.width;
    target.y = 1 - (event.clientY - bounds.top) / bounds.height;
  };

  const onPointerLeave = () => {
    target.x = 0.5;
    target.y = 0.5;
  };

  const resizeObserver = new ResizeObserver(resize);
  const pointerArea = canvas.closest('section');
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    const pastHero = entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0);
    const next = entry.isIntersecting ? 'hero' : pastHero && navbarContext ? 'navbar' : null;
    if (next === destination) return;
    destination = next;
    if (next !== 'navbar' && navbarCanvas) delete navbarCanvas.dataset.active;
    if (next !== 'hero') onPointerLeave();
    resize();
  });
  resizeObserver.observe(canvas);
  if (navbarCanvas) resizeObserver.observe(navbarCanvas);
  if (pointerArea) visibilityObserver.observe(pointerArea);
  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', syncPlayback);
  pointerArea?.addEventListener('pointermove', onPointerMove);
  pointerArea?.addEventListener('pointerleave', onPointerLeave);
  resize();

  return () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', syncPlayback);
    motion.removeEventListener('change', syncPlayback);
    pointerArea?.removeEventListener('pointermove', onPointerMove);
    pointerArea?.removeEventListener('pointerleave', onPointerLeave);
    gl.deleteProgram(colorProgram);
    gl.deleteProgram(flowProgram);
    gl.deleteVertexArray(colorArray);
    gl.deleteVertexArray(flowArray);
    gl.deleteBuffer(colorBuffer);
    gl.deleteBuffer(flowBuffer);
    gl.deleteBuffer(indexBuffer);
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
    delete canvas.dataset.ready;
    if (navbarCanvas) delete navbarCanvas.dataset.active;
  };
}

export default function HeroShaderCanvas({ navbarCanvasRef }: { navbarCanvasRef: RefObject<HTMLCanvasElement> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let active = true;
    let startFrame = 0;
    let dispose: (() => void) | undefined;
    const mount = () => {
      try {
        const gl = canvas.getContext('webgl2', {
          alpha: false,
          antialias: false,
          depth: false,
          powerPreference: 'low-power',
        });
        if (gl) dispose = mountShader(canvas, gl, navbarCanvasRef.current);
      } catch (error) {
        console.warn('Hero shader preview could not start.', error);
      }
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      dispose?.();
      dispose = undefined;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', mount);

    const showPosterThenMount = async () => {
      await posterRef.current?.decode().catch(() => undefined);
      if (!active) return;
      // Let the decoded poster paint before synchronous WebGL initialization.
      startFrame = requestAnimationFrame(() => {
        startFrame = requestAnimationFrame(mount);
      });
    };
    void showPosterThenMount();

    return () => {
      active = false;
      cancelAnimationFrame(startFrame);
      dispose?.();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', mount);
    };
  }, [navbarCanvasRef]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_34%,#263f36_10%,#62366a_42%,#a65f83_74%,#422542)]"
    >
      <picture className="absolute inset-0 block">
        <source media="(max-width: 767px)" srcSet={mobilePoster} />
        <img ref={posterRef} src={desktopPoster} alt="" fetchPriority="high" className="block h-full w-full object-cover" />
      </picture>
      <canvas
        ref={canvasRef}
        className="relative block h-full w-full opacity-0 transition-opacity duration-300 motion-reduce:transition-none data-[ready=true]:opacity-100"
      />
    </div>
  );
}
