#!/bin/bash

cmd=${1:-start}
# works on windows only. using first network interface.
pip=$(route print 0.0.0.0 | grep "0.0.0.0" | awk '{print $4}' | head -n 1)
next $cmd -H ${pip:-127.0.0.1} -p 4000
