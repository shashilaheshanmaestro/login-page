package orchestrator

type SemaphorePool struct {
	VIP chan struct{}
	PRO chan struct{}
}

func NewSemaphorePool(vipSize, proSize int) *SemaphorePool {
	return &SemaphorePool{
		VIP: make(chan struct{}, vipSize),
		PRO: make(chan struct{}, proSize),
	}
}

func (sp *SemaphorePool) Acquire(tier string) {
	switch tier {
	case "vip":
		sp.VIP <- struct{}{}
	case "pro":
		sp.PRO <- struct{}{}
	}
}

func (sp *SemaphorePool) Release(tier string) {
	switch tier {
	case "vip":
		<-sp.VIP
	case "pro":
		<-sp.PRO
	}
}
