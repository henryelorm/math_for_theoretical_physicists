import {lessons} from './lessons.js';
import {requirements,entryRequirements} from './prerequisites.js';
// Stable IDs retain their meanings; reading order is separate from ID.
export const modules = [
 ['Mathematical language and proof', [
 'Mathematical statements, definitions, axioms, and theorems',
 'Propositional logic: and, or, not, and implication',
 'Quantifiers: for every and there exists',
 'Negating statements involving quantifiers',
 'Necessary and sufficient conditions; logical equivalence',
 'Direct proofs and proofs by contrapositive',
 'Proof by contradiction',
 'Mathematical induction and strong induction',
 'Existence and uniqueness proofs',
 'Counterexamples and recognising invalid arguments',
 'Writing clear proofs and identifying hidden assumptions',
 'Proof workshop: numbers, sets, and functions']],
 ['Sets, functions, and abstract constructions', [
 'Sets, subsets, unions, intersections, and complements',
 'Cartesian products, power sets, and indexed families',
 'Functions: domains, codomains, images, and inverse images',
 'Injective, surjective, and bijective functions',
 'Composition and inverse functions',
 'Finite sets, countability, and uncountability',
 'Relations, equivalence relations, and partitions',
 'Quotient sets, equivalence classes, and well-defined maps']],
 ['Computational foundations: selective review', [
 'Algebraic manipulation, equations, inequalities, and absolute values',
 'Functions, graphs, exponentials, logarithms, and trigonometry',
 'Complex numbers: Cartesian and polar forms, exponentials, and roots',
 'Single-variable differentiation and Taylor approximations',
 'Integration techniques and improper integrals',
 'Computational sequences, series, and power series',
 'Partial derivatives, multiple integrals, and coordinate changes',
 'Vector calculus and elementary first- and second-order ODEs']],
 ['Abstract linear algebra', [
 'Fields, vector spaces, and subspaces', 'Linear combinations, spans, and linear independence',
 'Bases, dimension, and coordinates', 'Linear maps and their matrix representations',
 'Kernels, images, and the rank-nullity theorem', 'Direct sums and quotient vector spaces',
 'Dual spaces, dual bases, and linear functionals', 'Eigenvalues, eigenvectors, and invariant subspaces',
 'Diagonalisation, minimal polynomials, and Jordan-form introduction',
 'Inner products, norms, orthogonality, and Gram-Schmidt', 'Orthogonal projections and least squares',
 'Adjoints; unitary, normal, and self-adjoint operators',
 'Finite-dimensional spectral theorem and singular value decomposition',
 'Bilinear forms, tensor products, and Schmidt decomposition']],
 ['Rigorous real analysis', [
 'Ordered fields, supremum, infimum, and completeness of the real numbers',
 'Sequences and rigorous definitions of convergence', 'Cauchy sequences and completeness',
 'Subsequences, boundedness, and Bolzano-Weierstrass', 'Infinite series and convergence tests',
 'Function limits and epsilon-delta arguments', 'Continuity and uniform continuity',
 'Differentiation and the mean value theorem', 'Taylor theorem and rigorous error estimates',
 'Riemann integration and the fundamental theorem of calculus',
 'Sequences of functions: pointwise and uniform convergence', 'Function series and power series',
 'Conditions for interchanging limits, derivatives, and integrals']],
 ['Abstract algebra', [
 'Groups and examples of symmetry groups', 'Subgroups, cyclic groups, and element orders',
 'Permutation groups', 'Cosets and Lagrange theorem', 'Homomorphisms, kernels, and images',
 'Normal subgroups and quotient groups', 'Group isomorphism theorems',
 'Group actions, orbits, and stabilisers', 'Rings, subrings, and integral domains',
 'Ideals, quotient rings, and ring homomorphisms', 'Fields and polynomial rings']],
 ['Metric spaces and topology', [
 'Metric spaces and examples beyond Euclidean space', 'Open sets, closed sets, interior, closure, and boundary',
 'Convergence and continuity in metric spaces', 'Complete metric spaces and contraction mappings',
 'Compactness, sequential compactness, and their metric-space relationship', 'Connectedness and path connectedness',
 'Topological spaces, bases, and continuous maps', 'Subspace, product, and quotient topologies',
 'Homeomorphisms and distinguishing spaces by their properties']],
 ['Rigorous multivariable analysis', [
 'Norms and limits in finite-dimensional spaces', 'Differentiability as approximation by a linear map',
 'Jacobians, directional derivatives, and the chain rule', 'Inverse function theorem',
 'Implicit function theorem', 'Higher derivatives, Hessians, and constrained optimisation',
 'Multiple integration and the change-of-variables theorem']],
 ['Complex analysis', [
 'Complex functions, limits, and differentiability', 'Holomorphic functions and Cauchy-Riemann equations',
 'Complex contour integration', 'Cauchy theorem and its domain assumptions',
 'Cauchy integral formula and consequences', 'Taylor and Laurent expansions',
 'Singularities, residues, and contour applications', 'Analytic continuation, logarithm branches, and branch cuts']],
 ['Elementary probability', [
 'Counting methods: permutations and combinations', 'Sample spaces, events, and probability axioms',
 'Conditional probability, independence, and Bayes theorem', 'Discrete random variables and common distributions',
 'Continuous random variables and probability densities',
 'Joint distributions, marginal distributions, and conditional distributions',
 'Expectation, variance, covariance, and transformations',
 'Laws of large numbers and central limit theorem: statements and applications']],
 ['Measure theory and integration', [
 'Sigma-algebras and measurable spaces', 'Measures and the construction of Lebesgue measure',
 'Measurable functions and almost-everywhere statements', 'Lebesgue integration',
 'Monotone convergence and Fatou lemma', 'Dominated convergence and applications',
 'Product measures, Tonelli theorem, and Fubini theorem', 'Lp spaces and Holder and Minkowski inequalities',
 'Modes of convergence: almost everywhere, in measure, and in Lp']],
 ['Functional analysis', [
 'Normed vector spaces and Banach spaces', 'Bounded linear maps and operator norms',
 'Continuous dual spaces and the Hahn-Banach theorem', 'Baire category and the uniform boundedness principle',
 'Open mapping and closed graph theorems', 'Hilbert spaces, orthonormal systems, and completeness',
 'Projection theorem and the Riesz representation theorem', 'Weak convergence and weak-star convergence',
 'Compact operators', 'Spectral theory of compact self-adjoint operators']],
 ['Fourier analysis and distributions', [
 'Orthogonal expansions and Fourier series', 'Pointwise, uniform, and L2 convergence of Fourier series',
 'Fourier transforms, convolution, and inversion', 'Parseval identity and Plancherel theorem',
 'Test functions and distributions', 'Distributional derivatives and the Dirac delta',
 'Tempered distributions and their Fourier transforms', 'Fundamental solutions and Green functions']],
 ['Differential equations and variational methods', [
 'ODE existence, uniqueness, and dependence on initial conditions',
 'Linear systems, matrix exponentials, and fundamental solutions', 'Dynamical systems, equilibria, and stability',
 'Calculus of variations and Euler-Lagrange equations',
 'PDE classification: elliptic, parabolic, and hyperbolic equations',
 'Heat, wave, Laplace, and Schrodinger equations', 'Weak derivatives and Sobolev spaces',
 'Weak formulations, boundary conditions, and existence methods',
 'Variational methods for eigenvalues and energy minimisation']],
 ['Operators and rigorous quantum mechanics', [
 'Densely defined operators and operator domains', 'Closed operators, closures, and adjoints',
 'Symmetric versus self-adjoint operators', 'Self-adjoint extensions and boundary conditions',
 'Resolvents, spectra, and spectral measures', 'Spectral theorem and functional calculus for self-adjoint operators',
 'Unitary evolution and Stone theorem', 'Schrodinger operators, quadratic forms, and perturbation methods']],
 ['Representation theory and Lie theory', [
 'Finite-dimensional complex representations of finite groups',
 'Invariant subspaces, irreducibility, and Maschke theorem', 'Schur lemma, characters, and orthogonality relations',
 'Character tables, irreducible decomposition, and point-group applications',
 'Matrix Lie groups and their Lie algebras', 'Exponential maps, generators, and commutation relations',
 'Representations of SO(3) and SU(2): rotations and spin',
 'Tensor-product representations and angular-momentum addition']],
 ['Differential geometry', [
 'Smooth manifolds, charts, and atlases', 'Smooth maps and coordinate independence',
 'Tangent spaces, tangent maps, and vector fields', 'Cotangent spaces and tensor fields',
 'Differential forms and exterior algebra', 'Exterior derivative and pullbacks',
 'Integration on manifolds and orientation', 'Generalised Stokes theorem',
 'Flows, Lie brackets, and Lie derivatives', 'Introduction to vector bundles and sections']],
 ['Graduate probability and stochastic processes', [
 'Probability spaces and measurable random variables',
 'Integration as expectation and convergence of random variables', 'Conditional expectation',
 'Rigorous laws of large numbers', 'Weak convergence, characteristic functions, and central limit theorems',
 'Markov chains and Markov processes', 'Martingales and introductory stopping-time methods',
 'Brownian motion and an introduction to stochastic dynamics']],
 ['Advanced quantum theory and quantum information', [
 'Positive operators, density matrices, and quantum measurements',
 'Composite systems, partial traces, and entanglement',
 'Completely positive maps, Kraus representations, and quantum channels',
 'Matrix inequalities, quantum entropy, and relative entropy',
 'Quantum simulation and mathematical foundations of quantum algorithms',
 'Tensor networks, matrix product states, and approximation',
 'Infinite-dimensional quantum systems and operator-algebra foundations',
 'Mathematical foundations of interacting quantum many-body systems']],
 ['Condensed matter and materials mathematics', [
 'Crystal lattices, reciprocal lattices, and Brillouin zones',
 'Point groups, space groups, and translation subgroups', 'Translation characters, wavevectors, and little groups',
 'Space-group representations and projective representations where needed', 'Periodic operators and Bloch-Floquet theory',
 'Spectral and variational methods for electronic structure',
 'Homotopy, fundamental groups, homology, and cohomology: introductory tools',
 'Berry phases, Berry connections, curvature, and Chern classes',
 'Mathematical descriptions of topological phases']],
 ['Relativity and geometric physics', [
 'Riemannian and Lorentzian metrics', 'Connections, covariant derivatives, and parallel transport',
 'Curvature, torsion, and geometric identities', 'Geodesics and variational characterisations',
 'Lorentzian causal structure', 'Geometric formulation of general relativity',
 'Initial-value problems and geometric PDEs', 'Symplectic manifolds and Hamiltonian mechanics']],
 ['Quantum field theory and gauge mathematics', [
 'Classical fields, actions, and field-theoretic variational principles',
 'Symmetries, Noether theorem, and conserved currents', 'Lie-group representations for relativistic fields',
 'Principal bundles and gauge transformations', 'Connections, curvature, and gauge fields',
 'Characteristic classes and topological aspects of gauge theory',
 'Distributions, correlation functions, and propagators in QFT',
 'Regularisation, renormalisation, and effective-field-theory foundations']],
 ['Statistical physics and mathematical machine learning', [
 'Convex sets, convex functions, and convex optimisation', 'Constrained optimisation, duality, and variational formulations',
 'Entropy, relative entropy, and information theory', 'Gibbs measures, partition functions, and equilibrium',
 'Stochastic processes in statistical physics', 'Ergodic theory and equilibrium sampling',
 'Large deviations and fluctuation principles', 'Statistical learning theory and symmetry-aware mathematical models']],
 ['Research: quantum many-body mathematics', [
 'C*-algebras and states', 'Representations of operator algebras and the GNS construction',
 'Von Neumann algebras', 'Thermodynamic limits', 'Spectral gaps and stability', 'Lieb-Robinson bounds and locality']],
 ['Research: topology and quantum matter', [
 'Deeper algebraic topology and cohomology', 'Vector bundles and characteristic classes', 'K-theory',
 'Elliptic operators and index theory', 'Category theory where required by the research problem',
 'Applications to topological quantum matter']],
 ['Research: mathematical QFT', [
 'Advanced distribution theory and wavefront sets', 'Microlocal analysis',
 'Constructive quantum field theory', 'Algebraic quantum field theory', 'Rigorous renormalisation']],
 ['Research: geometric physics', [
 'Advanced symplectic geometry and reduction', 'Geometric quantisation', 'Clifford algebras and spin groups',
 'Spin structures, spinors, and Dirac operators', 'Advanced gauge theory and geometric field equations']],
 ['Research: mathematical materials science', [
 'Advanced calculus of variations', 'Weak convergence, compactness, and lower semicontinuity',
 'Homogenisation and effective continuum descriptions', 'Gamma-convergence',
 'Rigorous electronic-structure theory and selected research problems']]
];
export function buildCurriculum(authored = lessons) {
 let nextId=1;
 const units=modules.flatMap(([module,titles],moduleIndex)=>titles.map((title,index)=>{
  const id=nextId++;
  return {id,title,module,moduleIndex,order:id,requires:requirements[id]??[...entryRequirements[moduleIndex]],recommended:index?[id-1]:[]};
 }));
 for(const [id,title,after] of [
  [237,'Determinants: alternating multilinear forms, properties, and the characteristic polynomial',35],
  [238,'Separation and countability axioms; compactness in topological spaces',75]
 ]) {
  const anchor=units.find(l=>l.id===after);
  units.push({id,title,module:anchor.module,moduleIndex:anchor.moduleIndex,order:after+0.5,requires:requirements[id],recommended:[after]});
 }
 return units.sort((a,b)=>a.order-b.order).map((unit,index)=>({
  ...unit,order:index+1,available:Object.hasOwn(authored,unit.id),
  recommended:unit.recommended.filter(id=>!unit.requires.includes(id)),
  prerequisiteStatus:'provisional',
  ...(unit.id===184?{scope:'Self-contained introduction to U(1) line bundles over the Brillouin torus: define the Berry connection, curvature, gauge changes, and first Chern number within this unit. Lessons 187/199/217 are later generalisations, not prerequisites.'}:{})
 }));
}
export const curriculum=buildCurriculum();
