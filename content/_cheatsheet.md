# Cheat sheet

A one-page reference for the whole course. Conventions: qubit 0 is the leftmost (most significant) qubit; $\omega_N = e^{2\pi i/N}$.

## States and measurement

| | |
|---|---|
| Qubit | $\ket\psi = \cos\frac\theta2\ket0 + e^{i\varphi}\sin\frac\theta2\ket1$, Bloch vector $(\sin\theta\cos\varphi, \sin\theta\sin\varphi, \cos\theta)$ |
| Basis states | $\ket\pm = \frac{\ket0\pm\ket1}{\sqrt2}$, $\ket{\pm i} = \frac{\ket0\pm i\ket1}{\sqrt2}$ |
| Born rule | $p(m) = \bra\psi\Pi_m\ket\psi = \Tr(\Pi_m\rho)$; $\expval A = \bra\psi A\ket\psi$ |
| Overlap on the Bloch sphere | $\lvert\braket\psi\phi\rvert^2 = \frac{1+\vec r\cdot\vec s}{2}$ |
| Shot noise | standard error of $\expval P$ from $N$ shots: $\sqrt{(1-\expval P^2)/N}$ |
| Bell states | $\ket{\Phi^\pm} = \frac{\ket{00}\pm\ket{11}}{\sqrt2}$, $\ket{\Psi^\pm} = \frac{\ket{01}\pm\ket{10}}{\sqrt2}$ |
| Density matrix | $\rho = \frac12(I + \vec r\cdot\vec\sigma)$, purity $\Tr\rho^2 = \frac{1+\lvert\vec r\rvert^2}{2}$ |
| Distances | $T = \frac12\norm{\rho-\sigma}_1$; $F = (\Tr\sqrt{\sqrt\rho\sigma\sqrt\rho})^2$; $1-\sqrt F\le T\le\sqrt{1-F}$ |

## Gates

| Gate | Matrix | Notes |
|---|---|---|
| $X, Y, Z$ | $\begin{pmatrix}0&1\\1&0\end{pmatrix}, \begin{pmatrix}0&-i\\i&0\end{pmatrix}, \begin{pmatrix}1&0\\0&-1\end{pmatrix}$ | $XY = iZ$, anticommute pairwise |
| $H$ | $\frac1{\sqrt2}\begin{pmatrix}1&1\\1&-1\end{pmatrix}$ | $HXH = Z$, $HZH = X$, $HYH = -Y$ |
| $S, T, P(\lambda)$ | $\mathrm{diag}(1, i)$, $\mathrm{diag}(1, e^{i\pi/4})$, $\mathrm{diag}(1, e^{i\lambda})$ | $T^2 = S$, $S^2 = Z$ |
| $R_a(\theta)$ | $e^{-i\theta\sigma_a/2} = \cos\frac\theta2I - i\sin\frac\theta2\sigma_a$ | rotation of the Bloch sphere by $\theta$ about axis $a$ |
| $U(\theta,\varphi,\lambda)$ | $\begin{pmatrix}\cos\frac\theta2 & -e^{i\lambda}\sin\frac\theta2\\ e^{i\varphi}\sin\frac\theta2 & e^{i(\varphi+\lambda)}\cos\frac\theta2\end{pmatrix}$ | any single-qubit gate (ZYZ Euler) |
| CNOT | $\ketbra00\otimes I + \ketbra11\otimes X$ | $X_c\to X_cX_t$, $Z_t\to Z_cZ_t$; reversed by $H^{\otimes2}$ |
| CZ, SWAP | $\mathrm{diag}(1,1,1,-1)$; 3 CNOTs | CZ is symmetric |
| $R_{ZZ}(\theta)$ | $e^{-i\theta Z\otimes Z/2}$ = CNOT · $R_z(\theta)$ · CNOT | $R_{XX}$: conjugate by $H^{\otimes2}$ |
| Toffoli | 6 CNOTs + 7 $T$ gates | universal for reversible logic |

Universal sets: CNOT plus all single-qubit gates (exactly); $H$, $T$ and CNOT (approximately with Solovay–Kitaev, $O(\log^c(1/\epsilon))$ gates). Clifford gates ($H, S$, CNOT) are classically simulable (Gottesman–Knill).

## Protocols and algorithms

| Algorithm | Key fact | Cost |
|---|---|---|
| Teleportation | Bell measurement + 2 bits + Pauli correction $X^{m_2}Z^{m_1}$ | 1 ebit, 2 bits |
| CHSH | classical $\le2$, quantum $2\sqrt2$ (Tsirelson) | |
| BB84 | key rate $1 - 2h(Q)$, threshold $Q\approx11\%$ | |
| Deutsch–Jozsa / Bernstein–Vazirani | $H^{\otimes n}\,O_f\,H^{\otimes n}$ | 1 query |
| Simon | samples $y$ with $y\cdot s = 0$ | $O(n)$ queries vs $\Omega(2^{n/2})$ |
| QFT | $\ket j\mapsto\frac1{\sqrt N}\sum_k\omega_N^{jk}\ket k$, product form | $O(n^2)$ gates |
| Phase estimation | $t$ bits, success $\ge8/\pi^2$; $t + \log(2+\frac1{2\delta})$ qubits for error $\delta$ | $2^t$ controlled-$U$ |
| Shor | order finding + continued fractions | $O(n^3)$ gates (schoolbook) |
| Grover | $k\approx\frac\pi4\sqrt{N/M}$, success $\sin^2((2k+1)\theta)$, $\sin\theta = \sqrt{M/N}$ | optimal $\Theta(\sqrt N)$ |
| Amplitude estimation | error $O(1/T)$ vs $O(1/\sqrt T)$ for sampling | |
| Hamiltonian simulation | 1st-order Trotter error $\frac{t^2}{2r}\sum\norm{[H_i,H_j]}$; qDRIFT $2\lambda^2t^2/N$; qubitization $O(\lambda t+\log\frac1\epsilon)$ | |
| HHL | $\tilde O(\log N\,s^2\kappa^2/\epsilon)$; optimal $O(\kappa\log\frac1\epsilon)$ | read the fine print |
| QAOA | $\prod e^{-i\beta_kB}e^{-i\gamma_kC}\ket+^{\otimes n}$; ring ratio $\frac{2p+1}{2p+2}$ | |
| Parameter shift | $\partial_\theta E = \frac{E(\theta+\pi/2)-E(\theta-\pi/2)}{2}$ | 2 circuits per parameter |

## Noise and error correction

| | |
|---|---|
| Channels | $\mathcal E(\rho) = \sum_kK_k\rho K_k^\dagger$, $\sum_kK_k^\dagger K_k = I$; Choi $J\succeq0$ |
| Depolarising | $\rho\mapsto(1-p)\rho + p\frac I2$, Bloch vector $\times(1-p)$ |
| Amplitude damping | $x,y\times\sqrt{1-\gamma}$; $z\mapsto(1-\gamma)z+\gamma$; $\gamma = 1-e^{-t/T_1}$ |
| Coherence | $\frac1{T_2} = \frac1{2T_1} + \frac1{T_\phi}$, so $T_2\le2T_1$ |
| Lindblad | $\dot\rho = -i[H,\rho] + \sum_k(L_k\rho L_k^\dagger - \frac12\{L_k^\dagger L_k,\rho\})$ |
| Codes | $[[n,k,d]]$ corrects $\lfloor\frac{d-1}2\rfloor$ errors; Knill–Laflamme $PE_a^\dagger E_bP = c_{ab}P$ |
| Examples | bit flip $[[3,1,1]]$, five-qubit $[[5,1,3]]$, Steane $[[7,1,3]]$, Shor $[[9,1,3]]$, surface $[[d^2,1,d]]$ |
| Threshold theorem | concatenation: $p^{(k)} = p_{\mathrm{th}}(p/p_{\mathrm{th}})^{2^k}$ |
| Surface code | $\epsilon_d\approx A(p/p_{\mathrm{th}})^{(d+1)/2}$, $p_{\mathrm{th}}\approx1\,\%$, $2d^2-1$ qubits |
| Magic states | 15-to-1 distillation: $p\mapsto35p^3$ |
| Randomized benchmarking | $P(m) = Af^m + B$, error per Clifford $r = \frac{(d-1)(1-f)}{d}$ |
| ZNE (scales 1, 3, 5) | $E_0\approx\frac{15}8E_1 - \frac54E_3 + \frac38E_5$ |

## Physics and chemistry

| | |
|---|---|
| Fermions | $\{a_i,a_j^\dagger\} = \delta_{ij}$; Jordan–Wigner $a_j = Z_{<j}\otimes\frac{X_j+iY_j}{2}$ |
| JW hopping | $a_j^\dagger a_{j+1} + \mathrm{h.c.} = \frac12(X_jX_{j+1} + Y_jY_{j+1})$; $n_j = \frac{I-Z_j}{2}$ |
| Hubbard | $-t\sum(a_{i\sigma}^\dagger a_{j\sigma}+\mathrm{h.c.}) + U\sum n_{i\uparrow}n_{i\downarrow}$; $J = 4t^2/U$ |
| Chemical accuracy | 1.6 mHa ≈ 1 kcal/mol |
| H₂ (STO-3G, 0.735 Å) | $E_{\mathrm{HF}} = -1.1167$, $E_{\mathrm{FCI}} = -1.1373$ Ha |
| Phase estimation for energies | success $\lvert\braket{E_0}{\psi_0}\rvert^2$; $\approx\frac{\pi\lambda}{2\epsilon}$ queries |
| Entanglement scaling | gapped 1D: area law; critical 1D: $\frac c6\ln\ell$ (open) |
| Structure factor | $S(q,\omega) = \sum_n\lvert\bra nS_q\ket0\rvert^2\delta(\omega - E_n + E_0)$ |
| Transmon | $f_{01}\approx\sqrt{8E_JE_C}-E_C$, $\alpha\approx-E_C$ |

## Complexity

$\mathrm{BPP}\subseteq\mathrm{BQP}\subseteq\mathrm{PP} = \mathrm{PostBQP}\subseteq\mathrm{PSPACE}$. Local Hamiltonian: QMA-complete. Linear XEB: $F = 2^n\langle p(x)\rangle - 1$ (1 ideal, 0 uniform, $\approx$ fidelity for noisy devices). Classical simulation costs: state vector $16\cdot2^n$ bytes; MPS $\sim n\chi^2$, $\chi\sim2^S$; stabilizer rank $\sim2^{0.23t}$ for $t$ $T$ gates.
