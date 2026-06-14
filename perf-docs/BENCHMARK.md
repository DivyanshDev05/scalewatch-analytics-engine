# Scalewatch Performance Benchmarks

## Configuration
* **Tool:** Apache Benchmark (ab)
* **Target:** `/api/metrics/dashboard`

## Baseline (Before Optimization)
* **Command:** `ab -n 5000 -c 50`
* **Throughput:** 2764.74 RPS
* **Max (Tail) Latency:** 431 ms
* **Bottleneck:** JVM memory stream collection forcing full-table scans via `findAll()`.
```
This is ApacheBench, Version 2.3 <$Revision: 1923142 $>
Copyright 1996 Adam Twiss, Zeus Technology Ltd, http://www.zeustech.net/
Licensed to The Apache Software Foundation, http://www.apache.org/

Benchmarking localhost (be patient)
Completed 500 requests
Completed 1000 requests
Completed 1500 requests
Completed 2000 requests
Completed 2500 requests
Completed 3000 requests
Completed 3500 requests
Completed 4000 requests
Completed 4500 requests
Completed 5000 requests
Finished 5000 requests


Server Software:        
Server Hostname:        localhost
Server Port:            8080

Document Path:          /api/metrics/dashboard
Document Length:        1741 bytes

Concurrency Level:      50
Time taken for tests:   1.808 seconds
Complete requests:      5000
Failed requests:        0
Total transferred:      9785000 bytes
HTML transferred:       8705000 bytes
Requests per second:    2764.74 [#/sec] (mean)
Time per request:       18.085 [ms] (mean)
Time per request:       0.362 [ms] (mean, across all concurrent requests)
Transfer rate:          5283.78 [Kbytes/sec] received

Connection Times (ms)
              min  mean[+/-sd] median   max
Connect:        0    0   0.2      0       2
Processing:     2   14  11.2     11     431
Waiting:        2   13  11.1     11     429
Total:          3   14  11.2     11     431

Percentage of the requests served within a certain time (ms)
  50%     11
  66%     14
  75%     16
  80%     18
  90%     24
  95%     31
  98%     39
  99%     53
 100%    431 (longest request)
```

## Optimized (After Native SQL Limit)
* **Command:** `ab -n 10000 -c 100` (Doubled Concurrency)
* **Throughput:** 5930.92 RPS (🚀 ~2.1x increase)
* **Max (Tail) Latency:** 68 ms (📉 ~84% reduction)
* **Solution:** Pushed sorting and pagination natively onto PostgreSQL limits.
```
This is ApacheBench, Version 2.3 <$Revision: 1923142 $>
Copyright 1996 Adam Twiss, Zeus Technology Ltd, http://www.zeustech.net/
Licensed to The Apache Software Foundation, http://www.apache.org/

Benchmarking localhost (be patient)
Completed 1000 requests
Completed 2000 requests
Completed 3000 requests
Completed 4000 requests
Completed 5000 requests
Completed 6000 requests
Completed 7000 requests
Completed 8000 requests
Completed 9000 requests
Completed 10000 requests
Finished 10000 requests


Server Software:        
Server Hostname:        localhost
Server Port:            8080

Document Path:          /api/metrics/dashboard
Document Length:        1741 bytes

Concurrency Level:      100
Time taken for tests:   1.686 seconds
Complete requests:      10000
Failed requests:        0
Total transferred:      19570000 bytes
HTML transferred:       17410000 bytes
Requests per second:    5930.92 [#/sec] (mean)
Time per request:       16.861 [ms] (mean)
Time per request:       0.169 [ms] (mean, across all concurrent requests)
Transfer rate:          11334.77 [Kbytes/sec] received

Connection Times (ms)
              min  mean[+/-sd] median   max
Connect:        0    0   0.8      0       8
Processing:     2   16   7.7     16      68
Waiting:        2   16   7.6     15      68
Total:          2   17   7.7     16      68

Percentage of the requests served within a certain time (ms)
  50%     16
  66%     18
  75%     20
  80%     22
  90%     27
  95%     31
  98%     36
  99%     40
 100%     68 (longest request)
```