# Mathematical Model

## State

Object state:

s_o = (x_o, y_o, z_o)

Where:
- x_o is placement;
- y_o is routing;
- z_o is compression profile.

## Smoothed Read Rate

mu_hat_read(o, r, t) =
rho * mu_hat_read(o, r, t - 1) + (1 - rho) * lambda_read(o, r, t)

Implementation:
- if previousSmoothedReadRate exists and currentReadRate exists, use formula;
- otherwise use readRate.

## Regional Read Share

Lambda_read(o) = sum over r of mu_hat_read(o, r)

p_hat(o, r) = mu_hat_read(o, r) / Lambda_read(o)

If Lambda_read(o) = 0, latency component is 0.

## Access Latency

L(o, r_req, s) =
latency(r_req, selectedStoreRegion)
+ decompressionLatency(o, p)

Default consistency:
- ASYNC = 0 ms
- QUORUM = 5 ms
- STRICT = 15 ms

## Mean Latency

mu_L(o, s) =
sum over r of p_hat(o, r) * L(o, r, s)

## Latency Deviation

sigma_L(o, s) =
sqrt(sum over r of p_hat(o, r) * (L(o, r, s) - mu_L(o, s))^2)

## Risk-adjusted Latency

L_risk(o, s) =
mu_L(o, s) + riskCoefficient * sigma_L(o, s)

If robust latency is disabled:
L_risk(o, s) = mu_L(o, s)

## Effective Size

S_eff(o, p) =
S(o) / ratio(o, p)

For NONE profile:
ratio = 1

## Storage Cost

C_storage(o, s) =
sum over r in placedRegions of S_eff(o, p) * storageCostPerGb(r)

## Network Read Cost

C_network(o, s) =
sum over r_req of smoothedReadRate(o, r_req)
* S_eff(o, p)
* transferCostPerGb(selectedStoreRegion, r_req)

## Sync Cost

primaryRegion = first placed region

C_sync(o, s) =
writeRate(o) * S_eff(o, p)
* sum over r in placedRegions, r != primaryRegion of transferCostPerGb(primaryRegion, r)

If placedRegions size <= 1:
C_sync = 0

## CPU Cost

C_cpu(o, s) =
avgCpuCostUnit(placedRegions)
* (
  I_comp(o, p) * compressionCpuCost(p) * S(o)
  + totalReadRate(o) * decompressionCpuCost(p) * S_eff(o, p)
)

I_comp = 1 if compression profile changed, otherwise 0.

## Migration Cost

C_migration(o, s) =
m_x * changedPlacementCount * S(o)
+ m_z * compressionChanged * S(o)

In MVP:
m_x and m_z can use migrationWeight.

## Availability

A_o(s) =
1 - product over r in placedRegions of (1 - availability(r))

If placedRegions is empty:
A_o(s) = 0

## Normalization

phi(x, beta) =
ln(1 + x / beta)

Use safe implementation:
- x < 0 => x = 0
- beta must be > 0

Default beta:
- latencyBeta = 100
- storageBeta = 10
- networkBeta = 10
- syncBeta = 10
- cpuBeta = 10
- migrationBeta = 10

## Softplus

softplus(x) = ln(1 + exp(x))

Numerically stable implementation:
- if x > 30 return x
- if x < -30 return exp(x)
- otherwise return log1p(exp(x))

## SLA Penalty

Omega_SLA(s) =
latencyWeight * softplus((L_risk(o, s) - latencySlaMs(o)) / 10)

## Availability Penalty

Omega_A(s) =
availabilityWeight * softplus((availabilityRequirement(o) - A_o(s)) / 0.001)

Only if useAvailabilityPenalty = true.

## Budget Penalty

Omega_B(s) =
budgetWeight * softplus((costWithoutBudgetPenalty - budgetLimit) / tau_B)

tau_B = max(1, budgetLimit * 0.05)

Only if useBudgetPenalty = true and budgetLimit exists.

## Hot Compression Penalty

Temp(o) =
sum over r of smoothedReadRate(o, r)

Hot(o) =
1 / (1 + exp(-k * (Temp(o) - theta_hot)))

Default:
- k = 0.05
- theta_hot = 100

Omega_hot(o, p) =
cpuWeight * Hot(o) * complexity(p)

## Total Cost

J_o(s) =
latencyWeight * phi(L_risk, latencyBeta)
+ storageWeight * phi(C_storage, storageBeta)
+ networkWeight * phi(C_network, networkBeta)
+ syncWeight * phi(C_sync, syncBeta)
+ cpuWeight * phi(C_cpu, cpuBeta)
+ migrationWeight * phi(C_migration, migrationBeta)
+ Omega_SLA
+ Omega_A
+ Omega_B
+ Omega_hot

## Candidate Generation

Do not use full 2^R search in MVP.

Generate:
- current state;
- add one missing region;
- delete one placed region;
- change compression profile;
- optional combined best placement + best compression.

## Replication

DeltaJ_add(r) =
J(s_add(r)) - J(s_current)

Replicate if:
DeltaJ_add(r) < -addReplicaThreshold

## Deletion

DeltaJ_delete(r) =
J(s_delete(r)) - J(s_current)

Delete if:
DeltaJ_delete(r) < -deleteReplicaThreshold

deleteReplicaThreshold should be greater than addReplicaThreshold.

## Compression Selection

p_best =
arg min over p in allowedProfiles of J(s_p)

Change compression if:
J(s_p_best) + compressionChangeThreshold < J(s_current)

## Baselines

Implement:
- NO_REPLICATION
- FULL_REPLICATION
- STATIC_PLACEMENT

All baselines must use the same cost function.