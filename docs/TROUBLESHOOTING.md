# SahaCare Development Troubleshooting Guide

## Niger-Specific Issues

### USSD Gateway Issues

**Symptom**: USSD sessions timeout or response times >2 seconds

**Diagnosis**:
1. Check Redis cache health:
   ```bash
   redis-cli ping
   # Should return: PONG
   ```

2. Verify SlotSnapshot cache warming:
   ```bash
   redis-cli KEYS "slot:*"
   # Should show cached appointment slots
   ```

3. Monitor network latency:
   ```bash
   curl -w "%{time_total}" http://localhost:3005/health
   ```

**Solutions**:
- Restart Redis: `docker-compose restart redis`
- Warm cache manually: `npm run cache:warm`
- Check USSD gateway logs: `npm run logs:ussd`

### Mobile Money Integration Issues

**Symptom**: Payment processing failures or long response times

**Diagnosis**:
1. Check mock services are running in development:
   ```bash
   echo $USE_MOCK_AIRTEL_MONEY  # Should be true
   echo $USE_MOCK_MOOV_MONEY    # Should be true
   ```

2. Validate service connectivity:
   ```bash
   npm run credentials:validate
   ```

3. Test payment workflow:
   ```bash
   curl -X POST http://localhost:3001/test-payment
   ```

**Solutions**:
- Enable mock services: Set environment variables to true
- Restart payment service: `npm run restart:payment`
- Check payment service logs: `npm run logs:payment`

### Database Connection Issues

**Symptom**: Database connection errors or slow queries

**Diagnosis**:
1. Check PostgreSQL status:
   ```bash
   docker-compose ps postgresql
   ```

2. Test database connection:
   ```bash
   npm run db:test-connection
   ```

3. Monitor query performance:
   ```bash
   npm run db:slow-queries
   ```

**Solutions**:
- Restart PostgreSQL: `docker-compose restart postgresql`
- Run migrations: `npm run db:migrate`
- Check connection pool settings in `.env`

## Development Environment Issues

### Node.js Version Problems

**Symptom**: Build failures or USSD gateway compatibility issues

**Diagnosis**:
```bash
node --version
# Must be exactly v20.x.x
```

**Solutions**:
```bash
# Using nvm
nvm install 20
nvm use 20

# Or install Node.js 20 LTS directly
```

### Package Installation Failures

**Symptom**: npm install errors or missing dependencies

**Diagnosis**:
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

**Solutions**:
- Use exact Node.js 20 LTS
- Clear npm cache completely
- Delete node_modules and reinstall

### Docker Issues

**Symptom**: Services fail to start in Docker containers

**Diagnosis**:
1. Check Docker daemon:
   ```bash
   docker --version
   docker-compose --version
   ```

2. Check running containers:
   ```bash
   docker-compose ps
   ```

3. View container logs:
   ```bash
   docker-compose logs postgresql
   docker-compose logs redis
   ```

**Solutions**:
```bash
# Stop all containers
docker-compose down

# Remove containers and volumes
docker-compose down -v

# Rebuild and start
docker-compose -f docker-compose.dev.yml up -d --build
```

## Testing Issues

### Jest Test Failures

**Symptom**: Tests fail with timeout or import errors

**Diagnosis**:
1. Check test configuration:
   ```bash
   npm run test -- --verbose
   ```

2. Verify test database connection:
   ```bash
   npm run test:db-connection
   ```

**Solutions**:
- Increase Jest timeout in `jest.config.js`
- Set up test database: `npm run db:test-setup`
- Clear Jest cache: `npm run test -- --clearCache`

### TypeScript Compilation Errors

**Symptom**: Build failures or type checking errors

**Diagnosis**:
```bash
npm run typecheck
# Shows all TypeScript errors
```

**Solutions**:
- Update type definitions: `npm run types:update`
- Check tsconfig.json configuration
- Verify all shared types are exported correctly

### Performance Test Failures

**Symptom**: USSD response time validation fails

**Diagnosis**:
1. Check current response times:
   ```bash
   npm run test:performance:current
   ```

2. Profile slow operations:
   ```bash
   npm run profile:ussd
   ```

**Solutions**:
- Optimize database queries
- Warm Redis cache before testing
- Check network simulation settings

## Service-Specific Issues

### Communication Domain (USSD/SMS)

**Common Issues**:
1. **Session Management**: USSD sessions lost during timeout
2. **Bilingual Support**: Character encoding issues with Hausa text
3. **SMS Delivery**: Messages not sent or delayed

**Debug Commands**:
```bash
# Check USSD session store
redis-cli KEYS "session:*"

# Test bilingual message formatting
npm run test:bilingual

# Verify SMS gateway connectivity
npm run test:sms-gateway
```

### Appointment Domain

**Common Issues**:
1. **Double Booking**: Race conditions in slot reservation
2. **Query Performance**: Slow appointment availability lookups
3. **Data Validation**: Patient information validation failures

**Debug Commands**:
```bash
# Check slot lock status
redis-cli KEYS "lock:slot:*"

# Profile appointment queries
npm run profile:appointments

# Validate patient data schema
npm run validate:patient-schema
```

### Payment Domain

**Common Issues**:
1. **Pre-authorization**: Mobile money holds fail
2. **Refund Processing**: Delayed refund execution
3. **Transaction Logging**: Audit trail gaps

**Debug Commands**:
```bash
# Check payment queue
redis-cli LLEN payment:queue

# Verify transaction logs
npm run audit:payments

# Test refund workflow
npm run test:refunds
```

### Clinic Interface (Frontend)

**Common Issues**:
1. **Bundle Size**: JavaScript bundle too large for 2G
2. **Offline Sync**: Data synchronization failures
3. **PWA Installation**: Service worker registration issues

**Debug Commands**:
```bash
# Analyze bundle size
npm run analyze:bundle

# Check service worker status
npm run debug:sw

# Test offline functionality
npm run test:offline
```

## Niger Infrastructure Considerations

### 2G Network Simulation

For testing under Niger network conditions:

```bash
# Simulate 2G network
npm run simulate:2g

# Test with network throttling
npm run test:network:throttled

# Monitor performance under constraints
npm run monitor:2g
```

### Cultural Calendar Integration

**Issue**: Date formatting or Islamic calendar conflicts

**Debug**:
```bash
# Test cultural calendar functions
npm run test:cultural-calendar

# Verify prayer time calculations
npm run test:prayer-times

# Check bilingual date formatting
npm run test:dates:bilingual
```

### Healthcare Compliance Validation

**Issue**: Audit trail or encryption compliance failures

**Debug**:
```bash
# Validate audit logs
npm run validate:audit-logs

# Check data encryption
npm run test:encryption

# Verify compliance requirements
npm run test:healthcare-compliance
```

## Emergency Procedures

### System Recovery

If multiple services are failing:

```bash
# Complete system reset
npm run system:reset

# Rebuild all services
npm run build:clean

# Restart in safe mode
npm run start:safe-mode
```

### Data Recovery

If database corruption or data loss occurs:

```bash
# Create emergency backup
npm run backup:emergency

# Restore from latest backup
npm run restore:latest

# Verify data integrity
npm run verify:data-integrity
```

### Performance Emergency

If USSD response times are critical:

```bash
# Enable performance mode
npm run mode:performance

# Warm all caches
npm run cache:warm:all

# Monitor critical metrics
npm run monitor:critical
```

## Getting Help

### Log Analysis

Always include relevant logs when seeking help:

```bash
# Collect all service logs
npm run logs:collect

# Generate diagnostic report
npm run diagnostics:report

# Export system health
npm run health:export
```

### Debug Information

Include this information when reporting issues:

```bash
# System information
npm run info:system

# Environment configuration
npm run info:environment

# Service status
npm run info:services
```

### Performance Metrics

For performance-related issues:

```bash
# Current performance metrics
npm run metrics:current

# Performance history
npm run metrics:history

# Niger-specific benchmarks
npm run benchmarks:niger
```