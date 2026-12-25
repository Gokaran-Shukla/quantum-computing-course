# Glossary: one entry per line, "term, alias :: definition". The first use of each term in a module becomes tappable. No $ formulas here.
active space :: The few orbitals that are treated exactly.
adiabatic computation :: Computing by slowly changing a Hamiltonian.
adiabatic theorem :: If things change slowly enough, a system stays in its ground state.
adjacency matrix :: A table that says which nodes of a graph are connected.
amplitude amplification :: Raises the probability of good results by repeated rotations.
amplitude damping :: Loss of energy: 1 falls to 0.
amplitude encoding :: Stores a list of numbers in the amplitudes of a few qubits.
amplitude estimation :: Measures a probability with an error of 1/M instead of 1/√M.
amplitude, amplitudes :: A complex number in front of a basis state. Its squared magnitude is a probability.
ancilla, ancillas :: An auxiliary qubit.
ansatz :: A trial circuit with adjustable parameters.
anyon, anyons :: A particle in two dimensions that's neither boson nor fermion.
approximation ratio :: The value reached divided by the best possible one.
atomic clock, atomic clocks :: Measures time by the frequency of an atom.
barren plateau, barren plateaus :: A landscape so flat that no direction can be recognised.
basis set, basis sets :: The functions from which orbitals are built.
basis, bases :: A set of vectors from which every other one can be built in exactly one way.
BB84 :: The first protocol for quantum key distribution, from 1984.
Bell inequality, Bell inequalities :: A limit for the correlations that any local theory allows. Quantum mechanics exceeds it.
Bell measurement, Bell measurements :: Asks two qubits which of the four Bell states they're in.
Bell state, Bell states, Bell pair, Bell pairs :: One of four maximally entangled states of two qubits.
benchmark, benchmarks :: A standard test for comparison.
big-O notation, big-O :: Says how the cost grows with the size of the input.
blind quantum computing :: Using a distant quantum computer without its owner learning what's calculated.
Bloch sphere :: A globe whose points are the pure states of one qubit.
Bloch vector :: The arrow from the centre of the Bloch sphere to the state.
block encoding, block encodings :: Hides any matrix in the corner of a larger unitary.
Born rule :: Probability = squared magnitude of the amplitude.
boson sampling :: Sends photons through a network. The results are hard to imitate classically.
boson, bosons :: Particles such as photons, which like to share a state.
BQP :: The problems that a quantum computer can solve efficiently.
bra, bras :: The notation ⟨ψ|: the row vector that belongs to a ket.
braiding :: Moving anyons around each other. It carries out gates.
Bravyi–Kitaev transformation, Bravyi–Kitaev :: A translation of fermions into qubits with shorter strings.
break-even point :: The size from which on a new method is faster than the old one.
channel capacity, channel capacities :: How much gets through a noisy line per use.
chemical accuracy :: An error below 1 kcal/mol, about 1.6 millihartree.
CHSH game :: A game for two separated players that's won more often with entanglement.
circuit depth :: The number of layers of gates that must be carried out one after the other.
circuit optimisation :: Making a circuit shorter without changing what it does.
classical bit, classical bits :: An ordinary bit: 0 or 1.
Clifford gate, Clifford gates :: A gate that turns Pauli gates into Pauli gates, such as H, S and CNOT.
Clifford group :: All circuits made from H, S and CNOT. They're easy to simulate.
clock speed :: How many steps are carried out per second.
cluster state, cluster states :: A grid of qubits, entangled with their neighbours: the raw material of the one-way computer.
CNOT gate, CNOT :: Flips the second qubit if the first one is 1.
code distance :: The smallest number of errors that turns one code state into another.
coherence time, coherence times :: How long a qubit keeps its phase, often T2.
coherent information :: Measures how much quantum information gets through a channel.
coin operator :: The gate that decides the direction in a quantum walk.
collapse :: The change of the state by a measurement, to the state that fits the result.
combinatorial optimisation :: Finding the best of a finite but huge number of possibilities.
commutator, commutators :: AB − BA. It's zero if the order doesn't matter.
complex number, complex numbers :: A number a + bi with a real and an imaginary part, or a length and an angle.
complexity class, complexity classes :: A set of problems that need similar resources.
condition number :: Says how sensitive a linear system is. Large means difficult.
contextuality :: A result can't be thought of as a value that exists independently of what else is measured.
continued fraction, continued fractions :: A way to write numbers that finds the best simple fractions.
controlled gate, controlled gates :: A gate that acts only if a control qubit is 1.
controlled phase gate, controlled phase gates :: Multiplies by a phase only if both qubits are 1.
correlation energy :: What Hartree–Fock misses.
correlation length :: How far apart two spins can still influence each other.
coupling map :: Which pairs of qubits can be joined by a gate on a machine.
creation operator, creation operators :: Adds a particle to an orbital.
crosstalk :: A gate on one qubit disturbs its neighbours.
CSS code, CSS codes :: A code with separate checks for bit flips and phase flips.
data compression :: Writing the same information with fewer symbols.
decoder, decoders :: The classical program that finds the likely error from the syndrome.
density matrix, density matrices :: Describes any state, including mixtures and parts of entangled systems.
dephasing :: Loss of the relative phase.
depolarizing channel :: Noise that replaces the state by complete disorder with some probability.
dequantisation, dequantised :: A classical algorithm that's nearly as good as the quantum one it was modelled on.
diffusion operator :: The step in Grover's algorithm that reflects all amplitudes about their average.
discrete Fourier transform :: Splits a list of numbers into its frequencies.
DiVincenzo criteria :: Five requirements for the hardware of a quantum computer.
eavesdropper :: Somebody who listens in secretly, usually called Eve.
eigenphase, eigenphases :: The phase of an eigenvalue of a unitary matrix.
eigenvalue, eigenvalues :: The factor by which a matrix stretches one of its special directions.
eigenvector, eigenvectors, eigenstate, eigenstates :: A vector whose direction a matrix doesn't change.
electronic structure :: How the electrons of a molecule or solid arrange themselves.
end-to-end complexity :: The cost of an algorithm including input, output and all repetitions.
entanglement distillation :: Makes a few good entangled pairs from many bad ones.
entanglement entropy :: The entropy of one part. It measures how entangled two parts of a pure state are.
entanglement swapping :: Connects two entangled pairs to a longer one by a Bell measurement in the middle.
entanglement, entangled :: A joint state of several systems that can't be described by giving each part a state of its own.
entropy, entropies :: A measure of uncertainty, in bits or qubits.
error mitigation :: Corrects averages afterwards instead of correcting errors on the way.
error rate, error rates :: The fraction of wrong results.
error threshold :: The error rate below which larger codes become better.
Euler angles :: Three angles that describe any rotation as three simple ones.
expectation value, expectation values :: The average result of many measurements on equally prepared systems.
factoring :: Splitting a whole number into its prime factors.
fault tolerance, fault-tolerant :: Computing so that single errors don't spread.
feature map, feature maps :: Turns data into vectors, or quantum states, in which patterns are easier to see.
feedforward :: Later steps depend on earlier measurement results.
fermion, fermions :: Particles such as electrons. No two can be in the same state.
fidelity :: How similar two states are, from 0 to 1.
Fock space :: The state space for any number of particles.
generalisation :: How well a model does on new data.
GHZ state, GHZ states :: All qubits 0 plus all qubits 1.
Gibbs state, Gibbs states :: The state of a system at a certain temperature.
global phase :: A common factor of the whole state. It can't be observed.
graph state, graph states :: Qubits joined by CZ gates along the edges of a graph.
graph, graphs :: Points (nodes) and connections (edges).
greatest common divisor :: The largest number that divides two others.
ground state, ground states :: The state of lowest energy.
Grover's algorithm :: Searches N possibilities in about √N steps.
Hadamard gate, Hadamard gates :: Turns 0 and 1 into equal superpositions, and back.
Hadamard test :: Measures the expectation value of a unitary with one auxiliary qubit.
Hadamard transform :: A Hadamard gate on every qubit.
Hamiltonian, Hamiltonians :: The matrix of the energy. It determines how a system evolves.
Hamming code :: Stores 4 bits in 7 and corrects any single error.
Hartree–Fock method, Hartree–Fock :: Each electron feels only the average of the others.
Heisenberg limit :: The best possible accuracy: the error falls like 1/N with the total effort N.
Heisenberg model :: Neighbouring spins that prefer to be parallel or antiparallel, in any direction.
Hermitian :: A matrix equal to its own conjugate transpose. It has real eigenvalues.
HHL algorithm, HHL :: Prepares a quantum state proportional to the solution of a linear system.
hidden subgroup problem :: The common form of the problems that Simon's and Shor's algorithms solve.
hitting time :: How long a walk needs to reach its destination.
Holevo bound :: One qubit brings at most one classical bit.
Hubbard model :: Electrons that hop between sites and repel each other when they meet.
information theory :: The science of how much can be compressed and transmitted.
inner product, inner products :: Multiplies two vectors to one number that says how much they overlap.
interference :: Amplitudes of different paths add up. They can strengthen or cancel each other.
Ising model :: Spins that point up or down and influence their neighbours.
Jordan–Wigner transformation, Jordan–Wigner :: Translates fermions into qubits, one per orbital, with strings of Z for the signs.
Josephson junction :: A thin barrier between superconductors, the heart of a transmon.
ket, kets :: The notation |ψ⟩ for a state: a column vector.
Kraus operators, Kraus operator :: The matrices with which a channel is written.
Landauer's principle :: Erasing a bit costs a minimum of heat.
lattice surgery :: Joins and cuts patches of surface code to make gates.
linear combination of unitaries, LCU :: A method for applying a sum of gates with the help of ancillas.
linear system, linear systems :: Several linear equations at once: Ax = b.
local hidden variables, hidden variables :: The idea that results are fixed beforehand by unknown local quantities.
LOCC :: Local operations and classical communication: what separated partners can do without exchanging qubits.
logic gate, logic gates :: A small circuit that turns bits into other bits.
logical error rate :: How often a protected qubit fails.
logical qubit, logical qubits :: A protected qubit made of many physical ones.
loophole, loopholes :: A gap in an experiment that would still allow a classical explanation.
machine learning :: Programs that find rules from examples.
magic state, magic states :: A specially prepared state with which a T gate can be carried out.
MaxCut :: Divide the nodes of a graph into two groups so that as many edges as possible run between them.
measurement, measurements :: Asking a quantum system a question. It gives one of the possible answers and is changed by it.
measurement-based computation :: Computing only by measuring a prepared entangled state.
mixed state, mixed states :: A state that isn't completely known.
mixer :: The part of QAOA that moves between solutions.
modular exponentiation :: Calculating powers and keeping only the remainder.
molecular orbital, molecular orbitals :: The state of one electron in a molecule.
monogamy :: Strong entanglement with one partner leaves none for others.
Monte Carlo method, Monte Carlo :: Calculates averages from random samples.
mutual information :: How much one part tells about another.
NAND gate, NAND :: Gives 0 only if both inputs are 1. All others can be built from it.
native gate, native gates :: A gate that the hardware carries out directly.
neutral atom, neutral atoms :: An atom held by laser light.
no-cloning theorem, no-cloning :: An unknown quantum state can't be copied.
no-signalling :: Entanglement alone can't transmit messages.
nonlocality :: Correlations that no local theory can explain.
NP-complete :: The hardest problems whose solutions are easy to check.
observable, observables :: A quantity that can be measured, represented by a Hermitian matrix.
one-time pad :: A perfectly secure cipher: a random key as long as the message, used once.
optimiser, optimisers :: The classical program that chooses the next parameters.
oracle, oracles :: A circuit that calculates a function for the algorithm, treated as a sealed box.
order finding :: Finding the smallest power of a number that gives remainder 1.
orthonormal :: At right angles to each other, and all of length 1.
overfitting :: Learning the examples by heart instead of the rule.
parameter-shift rule :: Gets an exact gradient from two shifted measurements.
parity check, parity checks :: Asks whether the number of ones in a group is even or odd.
partial trace :: Calculates the state of one part of a larger system.
Pauli exclusion principle :: Two fermions can't be in the same state.
Pauli gate, Pauli gates :: One of the gates X, Y, Z.
Pauli matrices, Pauli matrix :: X, Y and Z: the three half turns of a qubit.
Pauli string, Pauli strings :: A product of Pauli matrices, one for each qubit, such as XZIY.
period, periods :: The distance after which something repeats.
periodic state, periodic states :: A superposition whose amplitudes repeat at regular distances.
phase estimation :: Finds the phase that a gate gives to its eigenstate, digit by digit.
phase gate, phase gates :: Leaves 0 as it is and multiplies 1 by a phase.
phase kickback :: A gate on the target leaves its phase on the control.
phase transition, phase transitions :: A sudden change of the kind of order.
photonic qubit, photonic qubits :: A qubit made of light.
physical qubit, physical qubits :: A single real qubit in the hardware.
polynomial approximation :: Replacing a function by a polynomial that's close to it.
post-quantum cryptography :: Classical encryption that should resist quantum computers as well.
POVM, POVMs :: The most general kind of measurement. It can have more results than the system has levels.
privacy amplification :: Shortens a partly known key until the spy knows nothing about it.
probabilistic error cancellation :: Undoes noise on average by random extra gates and signs.
process fidelity :: How close a real gate is to the ideal one.
product state, product states :: A state of several systems in which each has its own state.
projective measurement, projective measurements :: The ordinary measurement in an orthonormal basis or of an observable.
projector, projectors :: A matrix that keeps the part of a vector in one direction or subspace and removes the rest.
promise problem, promise problems :: A problem in which the input is guaranteed to have a certain property.
purification, purifications :: A pure state on a larger system whose part is the given mixed state.
purity :: 1 for a pure state, smaller for a mixed one.
QAOA :: A circuit for optimisation that alternates cost and mixer.
QRAM :: A memory that can be asked in superposition.
quadratic speed-up, quadratic speed-ups :: √N steps instead of N.
quantum advantage :: A quantum computer does something that no classical one can do in reasonable time.
quantum annealing :: Searches for a minimum by slowly reducing quantum fluctuations.
quantum channel, quantum channels :: The most general physical change of a state, including noise.
quantum circuit, quantum circuits :: A drawing or list of gates applied to qubits from left to right.
quantum counting :: Estimates how many solutions there are.
quantum error correction :: Protects states by spreading them over several qubits.
quantum Fourier transform, QFT :: The Fourier transform carried out on amplitudes.
quantum internet :: A network that distributes entanglement.
quantum kernel, quantum kernels :: A measure of similarity: the overlap of two data states.
quantum key distribution, QKD :: Creates a common secret key whose secrecy is guaranteed by quantum mechanics.
quantum memory, quantum memories :: Stores qubits for some time.
quantum neural network, quantum neural networks :: A circuit with adjustable angles that's trained on data.
quantum repeater, quantum repeaters :: Connects short pieces of entanglement to a long one.
quantum SDK :: A software library for writing quantum programs, such as Qiskit.
quantum signal processing, QSP :: Applies a polynomial to a number by alternating two rotations.
quantum volume :: A single number for the size and quality of a machine.
quantum walk, quantum walks :: A walk that takes all paths at once, with interference.
qubit, qubits :: The quantum version of a bit: a system with two states that can also be in any superposition of them.
qubitization :: Turns a Hamiltonian into a walk whose phases contain the energies.
QUBO :: An optimisation problem with yes/no variables and a quadratic cost.
quench, quenches :: A sudden change of the Hamiltonian, after which the system evolves.
query complexity :: The number of questions to the oracle that an algorithm needs.
Rabi oscillation, Rabi oscillations :: A driven qubit swings back and forth between 0 and 1.
Ramsey experiment :: Two quarter turns with a waiting time between them. It measures frequency and coherence.
random seed :: The starting number that makes random results repeatable.
random walk, random walks :: A movement in which every step is decided by chance.
randomized benchmarking :: Measures the average gate error with random circuits.
readout error, readout errors :: The machine reports 1 although it was 0, or the reverse.
relative phase :: The phase between two parts of a superposition. It decides how they interfere.
relaxation time :: T1: how long a qubit keeps its energy.
reproducibility :: Others can repeat your result.
resource estimate, resource estimates :: A calculation of how many qubits, gates and hours an algorithm needs.
reversible gate, reversible gates :: A gate whose input can be recovered from its output.
roots of unity :: The complex numbers whose N-th power is 1, evenly spaced on a circle.
rotation gate, rotation gates :: Turns the qubit about an axis by any angle.
RSA :: A widely used encryption method that rests on the difficulty of factoring.
Rydberg blockade :: One highly excited atom prevents its neighbour from being excited.
sampling problem, sampling problems :: The task of producing random results with a given distribution.
Schmidt decomposition :: Writes a state of two parts as a single sum of matching pairs.
second quantisation :: Describes a system by how many particles are in each orbital.
semiclassical QFT :: The QFT followed by measurements, carried out qubit by qubit with classical corrections.
shot, shots :: One run of a circuit with measurement at the end.
singular value, singular values :: How strongly a matrix stretches along its main directions.
Solovay–Kitaev theorem :: Any gate can be approximated by a short sequence from a universal set.
spatial search :: Finding a marked node of a graph by moving along its edges.
spectral function :: Shows which excitations a material has, by momentum and energy.
spectral gap :: The energy difference between the lowest state and the next.
spin echo :: A half turn in the middle that undoes slow phase errors.
spin model, spin models :: A model of a magnet: spins on a lattice that influence each other.
stabilizer simulation :: The efficient classical simulation of Clifford circuits.
stabilizer, stabilizers :: A Pauli string that leaves all code states unchanged.
statevector, state vector :: The list of all amplitudes.
statistical error :: The scatter of an average because of the limited number of runs.
Steane code :: A code with seven qubits that corrects any single error.
superdense coding :: Sends two bits with one qubit, by means of an entangled pair.
superposition :: A state made of several basis states at once, each with its own amplitude.
surface code, surface codes :: A code on a flat grid that needs only neighbouring gates.
SWAP test :: Finds out how similar two states are.
syndrome, syndromes :: The results of the parity checks. They point to the error, not to the state.
T count :: The number of T gates in a circuit.
T gate, T gates :: The phase gate with 45°. It's the expensive one in fault-tolerant machines.
teleportation :: Transfers the state of a qubit by means of an entangled pair and two classical bits.
tensor network, tensor networks :: Stores a state with little entanglement in many small connected tables.
tensor product, tensor products :: The rule for combining separate systems into one. The dimensions multiply.
time evolution :: How a state changes with time under a Hamiltonian.
Toffoli gate, Toffoli gates, Toffoli :: Flips the target if both controls are 1.
tomography :: Finding out an unknown state by many different measurements.
topological order :: Order that no local measurement can see, only the whole.
topological qubit, topological qubits :: A qubit whose information is spread out so that local noise can't reach it.
trace distance :: How well two states can be told apart by the best measurement.
transmon, transmons :: The usual superconducting qubit: a small circuit with a Josephson junction.
transpilation :: Rewriting a circuit for a certain machine.
transpiler, transpilers :: The program that rewrites a circuit for a certain machine.
trapped ion, trapped ions :: A charged atom held in a vacuum by electric fields.
Trotter formula :: Splits an evolution into many small simple steps.
truth table, truth tables :: Lists the output for every input.
Turing machine, Turing machines :: A simple imaginary machine that can compute whatever any computer can.
two-qubit gate, two-qubit gates :: A gate that joins two qubits. Usually the weakest point of a machine.
typical subspace :: The small part of the state space in which long messages nearly always lie.
uncertainty principle :: Two quantities that don't commute can't both have sharp values.
uncomputation, uncompute :: Running a calculation backwards to clean up auxiliary qubits.
unitary, unitaries :: A matrix that keeps all lengths and angles. Every quantum gate is one.
universal gate set, universal gate sets :: A few gates from which every quantum computation can be built.
variance :: The average squared distance from the mean.
variational principle :: No state has an energy below that of the ground state.
von Neumann entropy :: The entropy of a quantum state.
VQE :: Finds low energies with a short adjustable circuit and a classical optimiser.
W state, W states :: One qubit in 1 and the others in 0, in superposition over all places.
Werner state, Werner states :: A Bell state mixed with white noise.
zero-noise extrapolation :: Measures with more and more noise and calculates back to none.
