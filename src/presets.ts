import { PresetExample } from "./types";

// Helper to create a stylized math SVG as data URL
const makeMathSvgUrl = (latex: string, subtitle: string) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="100%" height="100%">
    <rect width="100%" height="100%" fill="#F8FAFC" rx="12"/>
    <defs>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid)" rx="12"/>
    
    <!-- Decorative sketch grid lines -->
    <path d="M 30,50 L 370,50" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4 4" opacity="0.4" />
    <path d="M 30,150 L 370,150" stroke="#94A3B8" stroke-width="1" stroke-dasharray="4 4" opacity="0.4" />
    
    <!-- Simulated handwritten equations (using a casual style) -->
    <g transform="translate(40, 90)">
      <text x="0" y="0" font-family="'Courier New', Courier, monospace" font-size="28" font-weight="bold" fill="#0F172A" letter-spacing="1">
        ${latex}
      </text>
    </g>
    
    <text x="40" y="150" font-family="'Courier New', Courier, monospace" font-size="14" font-weight="600" fill="#2563EB" opacity="0.8">
      ✎ ${subtitle}
    </text>
    <text x="350" y="30" font-family="sans-serif" font-size="11" fill="#64748B" text-anchor="end">
      Handwritten Workspace
    </text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const makeCircuitSvgUrl = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="100%" height="100%">
    <rect width="100%" height="100%" fill="#F8FAFC" rx="12"/>
    <defs>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid)" rx="12"/>
    
    <!-- Resistor -->
    <path d="M 80,100 L 120,100 L 125,90 L 135,110 L 145,90 L 155,110 L 165,90 L 175,110 L 180,100 L 220,100" fill="none" stroke="#0F172A" stroke-width="2.5" stroke-linejoin="round"/>
    <text x="140" y="75" font-family="'Courier New', Courier, monospace" font-size="16" font-weight="bold" fill="#0F172A">R = 50 Ω</text>
    
    <!-- Capacitor -->
    <path d="M 220,100 L 220,60 M 220,140 L 220,100 M 220,60 L 250,60 M 220,140 L 250,140" fill="none" stroke="#0F172A" stroke-width="2"/>
    <path d="M 250,50 L 250,150 M 260,50 L 260,150" fill="none" stroke="#0F172A" stroke-width="3"/>
    <path d="M 260,100 L 320,100" fill="none" stroke="#0F172A" stroke-width="2"/>
    <text x="275" y="85" font-family="'Courier New', Courier, monospace" font-size="16" font-weight="bold" fill="#0F172A">C = 10 μF</text>
    
    <!-- Terminals -->
    <circle cx="60" cy="100" r="4" fill="#0F172A"/>
    <circle cx="340" cy="100" r="4" fill="#0F172A"/>
    
    <!-- Labels -->
    <text x="50" y="80" font-family="'Courier New', Courier, monospace" font-size="14" font-weight="bold" fill="#2563EB">Vi(t)</text>
    <text x="330" y="80" font-family="'Courier New', Courier, monospace" font-size="14" font-weight="bold" fill="#2563EB">Vo(t)</text>
    
    <text x="40" y="180" font-family="'Courier New', Courier, monospace" font-size="13" font-weight="bold" fill="#1E293B">
      ✎ RC Low-Pass Filter Diagram
    </text>
    <text x="350" y="30" font-family="sans-serif" font-size="11" fill="#64748B" text-anchor="end">
      Engineering Diagram
    </text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const presetExamples: PresetExample[] = [
  {
    id: "preset-calculus",
    title: "Integration by Parts: ∫ x cos(x) dx",
    category: "Calculus",
    difficulty: "Intermediate",
    imageUrl: makeMathSvgUrl("∫ x ⋅ cos(x) dx", "Find the indefinite integral of x*cos(x)"),
    transcription: "\\int x \\cos(x) \\, dx",
    result: {
      title: "Indefinite Integral of x*cos(x)",
      category: "Calculus",
      difficulty: "Intermediate",
      transcription: "\\int x \\cos(x) \\, dx",
      corePrinciples: [
        {
          name: "Integration by Parts",
          description: "A technique derived from the product rule of differentiation, defined as ∫ u dv = u v - ∫ v du. It simplifies integrals where the integrand is a product of two functions."
        },
        {
          name: "LIATE Rule for choosing 'u'",
          description: "An acronym (Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential) used to prioritize which function to define as 'u'. Here, the algebraic term 'x' takes priority over the trigonometric term 'cos(x)'."
        }
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Choose u and dv",
          formula: "u = x, \\quad dv = \\cos(x) \\, dx",
          explanation: "Applying LIATE, we select the algebraic function u = x. The remaining part of the integrand becomes dv = cos(x) dx."
        },
        {
          stepNumber: 2,
          title: "Find du and v",
          formula: "du = dx, \\quad v = \\sin(x)",
          explanation: "Differentiate u to find du: d/dx(x) = 1, so du = dx. Integrate dv to find v: ∫ cos(x) dx = sin(x) (omitting the constant of integration for now)."
        },
        {
          stepNumber: 3,
          title: "Apply the Integration by Parts Formula",
          formula: "\\int u \\, dv = u \\cdot v - \\int v \\, du",
          explanation: "Substitute our values into the formula ∫ u dv = u v - ∫ v du. This transforms the original integral."
        },
        {
          stepNumber: 4,
          title: "Substitute and simplify",
          formula: "x \\cdot \\sin(x) - \\int \\sin(x) \\, dx",
          explanation: "Replace u, v, du, and dv with their respective terms. We are left with a much simpler second integral: ∫ sin(x) dx."
        },
        {
          stepNumber: 5,
          title: "Evaluate the final integral",
          formula: "x \\sin(x) - (-\\cos(x)) + C = x \\sin(x) + \\cos(x) + C",
          explanation: "Since the integral of sin(x) is -cos(x), we substitute it in. The double negative becomes a positive. Finally, we append the constant of integration 'C'."
        }
      ],
      summary: "The solution is x sin(x) + cos(x) + C. This problem illustrates how integration by parts acts as the inverse product rule. This specific integral is frequently found in Fourier analysis, signal processing, and mechanical vibration studies."
    }
  },
  {
    id: "preset-linear-algebra",
    title: "Eigenvalues of a 2x2 Matrix",
    category: "Linear Algebra",
    difficulty: "Advanced",
    imageUrl: makeMathSvgUrl("A = [ 4  1 ; 2  3 ]", "Find the eigenvalues of matrix A"),
    transcription: "A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}",
    result: {
      title: "Eigenvalues of a 2x2 Real Matrix",
      category: "Linear Algebra",
      difficulty: "Advanced",
      transcription: "A = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}",
      corePrinciples: [
        {
          name: "Characteristic Equation",
          description: "The eigenvalues of a matrix A are the roots of the characteristic polynomial det(A - λI) = 0, where λ represents the eigenvalues and I is the identity matrix."
        },
        {
          name: "Trace and Determinant Invariance",
          description: "For any square matrix, the sum of eigenvalues equals the trace of the matrix, and the product of eigenvalues equals the determinant."
        }
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Set up the Characteristic Equation",
          formula: "\\det(A - \\lambda I) = 0",
          explanation: "Subtract λ from the diagonal elements of matrix A and form the identity difference. We will find the values of λ that make this matrix singular."
        },
        {
          stepNumber: 2,
          title: "Substitute values into the determinant",
          formula: "\\det \\begin{pmatrix} 4 - \\lambda & 1 \\\\ 2 & 3 - \\lambda \\end{pmatrix} = 0",
          explanation: "Write out the matrix A - λI explicitly by modifying the diagonal terms of A."
        },
        {
          stepNumber: 3,
          title: "Compute the determinant",
          formula: "(4 - \\lambda)(3 - \\lambda) - (1 \\times 2) = 0",
          explanation: "Apply the determinant rule for a 2x2 matrix: det = ad - bc. Expand the polynomial equation."
        },
        {
          stepNumber: 4,
          title: "Expand and solve the quadratic polynomial",
          formula: "\\lambda^2 - 7\\lambda + 12 - 2 = \\lambda^2 - 7\\lambda + 10 = 0",
          explanation: "Expand the terms: 12 - 4λ - 3λ + λ^2 - 2. Grouping them yields the characteristic polynomial λ^2 - 7λ + 10 = 0."
        },
        {
          stepNumber: 5,
          title: "Factor the quadratic equation",
          formula: "(\\lambda - 5)(\\lambda - 2) = 0",
          explanation: "Find two numbers that multiply to 10 and add to -7. These are -5 and -2. This yields eigenvalues λ₁ = 5 and λ₂ = 2."
        }
      ],
      summary: "The eigenvalues of A are λ₁ = 5 and λ₂ = 2. As a quick verification: Trace(A) = 4 + 3 = 7 (which matches λ₁ + λ₂ = 7), and Det(A) = 4*3 - 2*1 = 10 (which matches λ₁ * λ₂ = 10). Finding eigenvalues is fundamental to solving systems of linear differential equations, modal analysis in structural engineering, and principal component analysis (PCA) in data science."
    }
  },
  {
    id: "preset-engineering",
    title: "RC Low-Pass Filter Frequency Response",
    category: "Electrical Engineering",
    difficulty: "Advanced",
    imageUrl: makeCircuitSvgUrl(),
    transcription: "\\text{Low-Pass Filter with } R = 50\\,\\Omega \\text{ and } C = 10\\,\\mu\\text{F}",
    result: {
      title: "RC Low-Pass Filter Transfer Function",
      category: "Electrical Engineering",
      difficulty: "Advanced",
      transcription: "H(j\\omega) = \\frac{1}{1 + j\\omega RC}",
      corePrinciples: [
        {
          name: "Voltage Divider Rule",
          description: "In the s-domain, the output voltage is divided across the capacitor's impedance relative to the total circuit impedance: Vo(s) = Vi(s) * (Zc / (Zr + Zc))."
        },
        {
          name: "Cutoff Frequency (f_c)",
          description: "The frequency at which the output power drops to half of the input power (-3dB point). Calculated as f_c = 1 / (2 * π * R * C)."
        }
      ],
      steps: [
        {
          stepNumber: 1,
          title: "Identify Component Impedances",
          formula: "Z_R = R, \\quad Z_C = \\frac{1}{j\\omega C}",
          explanation: "In AC steady-state analysis, we write the resistor impedance as R and the capacitor impedance as 1/(jωC), where ω is the angular frequency (2πf)."
        },
        {
          stepNumber: 2,
          title: "Set up the transfer function H(jω)",
          formula: "H(j\\omega) = \\frac{V_o(j\\omega)}{V_i(j\\omega)} = \\frac{Z_C}{Z_R + Z_C}",
          explanation: "Using the voltage divider rule, we find the ratio of output voltage Vo to input voltage Vi as the impedance of the capacitor divided by the sum of impedances."
        },
        {
          stepNumber: 3,
          title: "Simplify the transfer function",
          formula: "H(j\\omega) = \\frac{\\frac{1}{j\\omega C}}{R + \\frac{1}{j\\omega C}} = \\frac{1}{1 + j\\omega RC}",
          explanation: "Multiply both the numerator and the denominator by jωC to clear the fraction. This results in the standard first-order low-pass filter transfer function."
        },
        {
          stepNumber: 4,
          title: "Calculate the time constant (τ)",
          formula: "\\tau = R \\cdot C = 50\\,\\Omega \\times 10 \\times 10^{-6}\\,\\text{F} = 5 \\times 10^{-4}\\,\\text{seconds}",
          explanation: "Substitute the given values into the time constant formula τ = RC. 50 * 10e-6 Farads = 0.5 milliseconds (500 μs)."
        },
        {
          stepNumber: 5,
          title: "Calculate the Cutoff Frequency (f_c)",
          formula: "f_c = \\frac{1}{2\\pi \\tau} = \\frac{1}{2\\pi (5 \\times 10^{-4})} \\approx 318.3\\,\\text{Hz}",
          explanation: "Divide 1 by 2 * π * τ to convert the angular cutoff frequency to cycles per second (Hz). This low-pass filter attenuates signals with frequencies above ~318.3 Hz."
        }
      ],
      summary: "The transfer function is H(jω) = 1 / (1 + jωRC) with a cutoff frequency of approximately 318.3 Hz. Signals below this threshold pass with minimal attenuation, while higher frequencies are gradually filtered out. This basic circuit is the foundational building block for analog audio filters, anti-aliasing in analog-to-digital converters, and power supply ripple smoothers."
    }
  }
];
