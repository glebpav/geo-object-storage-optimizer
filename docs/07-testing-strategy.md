# Testing Strategy

## Backend Unit Tests

### ScenarioValidatorTest

- rejects empty regions;
- rejects negative latency;
- rejects R_min > R_max;
- rejects missing NONE compression profile;
- rejects unknown region in network links.

### CostFunctionTest

- effective size with NONE equals original size;
- effective size with ratio 2 equals size / 2;
- storage cost grows with replica count;
- robust latency is greater than mean when sigma > 0;
- availability increases with additional independent replica.

### ReplicationEvaluatorTest

- recommends adding replica when gain exceeds threshold;
- does not recommend when capacity is insufficient;
- does not recommend when maxReplicas reached.

### DeletionEvaluatorTest

- does not delete if minReplicas would be violated;
- does not delete if SLA would be violated;
- deletes when cost improvement exceeds threshold.

### CompressionEvaluatorTest

- selects NONE for hot object with high heavy-compression penalty;
- selects BALANCED or STRONG for cold compressible object;
- ignores compression profiles below minimum ratio.

### RuleGeneratorTest

- generates REPLICATE when region is added;
- generates DELETE when region is removed;
- generates COMPRESS when compression changes from NONE;
- generates KEEP when no changes are required.