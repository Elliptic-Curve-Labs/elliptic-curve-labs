pragma circom 2.2.2;
// NitoAI fixed polynomial neuron: y = x*x + 3*x + 2.
// Private witness, public output; this does not prove arbitrary LLM reasoning.
template Neuron() {
 signal input x;
 signal output y;
 signal bits[8];
 var sum = 0;
 for (var i=0;i<8;i++) { bits[i] <-- (x >> i) & 1; bits[i]*(bits[i]-1) === 0; sum += bits[i]*(2**i); }
 sum === x;
 y <== x*x+3*x+2;
}
component main = Neuron();
